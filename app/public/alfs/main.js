// 오륜미네랄: big 3D letters drop and bounce while candy balls and blocks pour (Rapier physics).
// Scroll the page: the camera moves in, and the letters the letters rise one by one into the air and line up side by side.
//
// Adapted from connect-ai-three example "physics" (kit by CONNECT AI LAB, MIT), which is adapted from the official
// three.js example physics_rapier_instancing (MIT). Rapier: @dimforge/rapier3d-compat (Apache-2.0).
// Font: Pretendard Bold subset (OFL-1.1), see LICENSE-fonts-OFL.txt in assets/.
import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const WORD = '오륜미네랄';
const LIFT_Y = 2.5; // height of the finished row

await RAPIER.init();
const world = new RAPIER.World( { x: 0, y: - 9.81, z: 0 } );

const renderer = new THREE.WebGLRenderer( { antialias: true } );
renderer.setPixelRatio( Math.min( window.devicePixelRatio, 2 ) );
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
document.body.appendChild( renderer.domElement );

const scene = new THREE.Scene();
scene.background = new THREE.Color( 0xffd9c2 );
scene.fog = new THREE.Fog( 0xffd9c2, 14, 30 );
scene.environment = new THREE.PMREMGenerator( renderer ).fromScene( new RoomEnvironment(), 0.04 ).texture;
scene.environmentIntensity = 0.3;

const camera = new THREE.PerspectiveCamera( 38, window.innerWidth / window.innerHeight, 0.1, 100 );

const sun = new THREE.DirectionalLight( 0xffffff, 2.6 );
sun.position.set( 4, 9, 5 );
sun.castShadow = true;
sun.shadow.mapSize.set( 2048, 2048 );
Object.assign( sun.shadow.camera, { left: - 7, right: 7, top: 7, bottom: - 7, near: 1, far: 30 } );
sun.shadow.radius = 4;
scene.add( sun, new THREE.HemisphereLight( 0xfff1e6, 0xb0573c, 0.45 ) );

const floor = new THREE.Mesh( new THREE.CylinderGeometry( 6, 6.2, 0.4, 96 ), new THREE.MeshStandardMaterial( { color: 0xf08a68, roughness: 0.7 } ) );
floor.position.y = - 0.2;
floor.receiveShadow = true;
scene.add( floor );
const floorCollider = world.createCollider( RAPIER.ColliderDesc.cylinder( 0.2, 6 ).setTranslation( 0, - 0.2, 0 ).setRestitution( 0.3 ).setFriction( 0.8 ) );
const ground = new THREE.Mesh( new THREE.PlaneGeometry( 80, 80 ), new THREE.ShadowMaterial( { color: 0xc06d50, opacity: 0.25 } ) );
ground.rotation.x = - Math.PI / 2;
ground.position.y = - 0.41;
ground.receiveShadow = true;
scene.add( ground );

let seed = 11;
const rand = () => ( ( seed = ( seed * 16807 ) % 2147483647 ) / 2147483647 );

// ---------- the letters: one rigid body each, collider = convex hull of the glyph ----------
const font = await new FontLoader().loadAsync( 'assets/bold.typeface.json' );
const letterColors = [ 0xff2d5f, 0x2f6bff, 0xffb000, 0x10b38a, 0x8a3dff ];
const letters = [];
let wordWidth = 0;
{

	const size = 1.35, scale = size / font.data.resolution;
	for ( const ch of WORD ) wordWidth += font.data.glyphs[ ch ].ha * scale;
	let x = - wordWidth / 2;
	[ ...WORD ].forEach( ( ch, i ) => {

		const geo = new TextGeometry( ch, { font, size, depth: 0.75, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 3 } );
		geo.computeBoundingBox();
		const c = geo.boundingBox.getCenter( new THREE.Vector3() );
		geo.translate( - c.x, - c.y, - c.z );
		const mesh = new THREE.Mesh( geo, new THREE.MeshPhysicalMaterial( { color: letterColors[ i % letterColors.length ], roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 } ) );
		mesh.castShadow = mesh.receiveShadow = true;
		scene.add( mesh );
		const body = world.createRigidBody( RAPIER.RigidBodyDesc.dynamic().setTranslation( x + c.x, 4.5 + i * 1.1, 0 ).setRotation( new THREE.Quaternion().setFromEuler( new THREE.Euler( 0.15 * ( i % 2 ? 1 : - 1 ), 0, 0.12 * ( i - 1.5 ) ) ) ) );
		const pts = geo.getAttribute( 'position' ).array;
		world.createCollider( RAPIER.ColliderDesc.convexHull( new Float32Array( pts ) ).setRestitution( 0.35 ).setFriction( 0.7 ).setDensity( 1.2 ), body );
		letters.push( { mesh, body, home: x + c.x, lifted: false, from: new THREE.Vector3(), fromQ: new THREE.Quaternion() } );
		x += font.data.glyphs[ ch ].ha * scale;

	} );

}

// ---------- the pour: instanced balls and rounded blocks ----------
const candy = [ 0xff3d6e, 0xffb31a, 0x14b8a6, 0x3b6cff, 0x9b51ff, 0xffffff, 0xff7a2f ];
function instanced( geometry, count, colliderOf, startAt ) {

	const mesh = new THREE.InstancedMesh( geometry, new THREE.MeshPhysicalMaterial( { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 } ), count );
	mesh.instanceMatrix.setUsage( THREE.DynamicDrawUsage );
	mesh.castShadow = mesh.receiveShadow = true;
	mesh.frustumCulled = false;
	const bodies = [];
	const color = new THREE.Color();
	for ( let i = 0; i < count; i ++ ) {

		const p = { x: ( rand() - 0.5 ) * 2.4, y: 7 + startAt + i * 0.045, z: ( rand() - 0.5 ) * 1.6 };
		const body = world.createRigidBody( RAPIER.RigidBodyDesc.dynamic().setTranslation( p.x, p.y, p.z ).setCanSleep( false ) );
		world.createCollider( colliderOf().setRestitution( 0.4 ).setFriction( 0.6 ), body );
		bodies.push( body );
		mesh.setColorAt( i, color.setHex( candy[ Math.floor( rand() * candy.length ) ] ) );

	}
	scene.add( mesh );
	return { mesh, bodies };

}
const R = 0.13;
const balls = instanced( new THREE.IcosahedronGeometry( R, 4 ), 360, () => RAPIER.ColliderDesc.ball( R ), 2.0 );
const blocks = instanced( new RoundedBoxGeometry( 0.24, 0.24, 0.24, 3, 0.05 ), 240, () => RAPIER.ColliderDesc.roundCuboid( 0.07, 0.07, 0.07, 0.05 ), 4.0 );

function shake() {

	for ( const group of [ balls, blocks ] ) for ( const b of group.bodies ) b.applyImpulse( { x: ( rand() - 0.5 ) * 0.08, y: rand() * 0.12, z: ( rand() - 0.5 ) * 0.08 }, true );
	for ( const L of letters ) {

		if ( L.lifted ) continue;
		const m = L.body.mass();
		L.body.applyImpulse( { x: ( rand() - 0.5 ) * 0.6 * m, y: ( 4.5 + rand() * 1.5 ) * m, z: ( rand() - 0.5 ) * 0.4 * m }, true );
		L.body.applyTorqueImpulse( { x: ( rand() - 0.5 ) * 0.3 * m, y: ( rand() - 0.5 ) * 0.3 * m, z: ( rand() - 0.5 ) * 0.3 * m }, true );

	}

}
renderer.domElement.addEventListener( 'dblclick', shake );

// ---------- camera framing: the final shot must fit the whole word, also on a narrow phone screen ----------
let endDist = 6.2;
function frame_() {

	camera.aspect = window.innerWidth / window.innerHeight;
	camera.updateProjectionMatrix();
	renderer.setSize( window.innerWidth, window.innerHeight );
	const tanH = Math.tan( THREE.MathUtils.degToRad( camera.fov / 2 ) ) * camera.aspect;
	endDist = Math.max( 6.2, ( wordWidth / 2 + 1.3 ) / tanH );

}
frame_();
window.addEventListener( 'resize', frame_ );

// ---------- scroll: 0 = the pile, 1 = camera close and the word lined up ----------
const ease = ( t ) => t * t * ( 3 - 2 * t );
const clamp01 = ( t ) => Math.min( 1, Math.max( 0, t ) );
let target = 0, s = 0;
function readScroll() {

	const max = document.documentElement.scrollHeight - window.innerHeight;
	target = max > 0 ? clamp01( window.scrollY / max ) : 0;
	document.getElementById( 'hint' ).style.opacity = target > 0.02 ? 0 : 1;

}
window.addEventListener( 'scroll', readScroll, { passive: true } );
readScroll();

const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3( 1, 1, 1 );
const idQ = new THREE.Quaternion();
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
let frame = 0, shaken = false;
// film mode (?film): the page is stepped by hand, one video frame at a time, for a frame-exact recording
const FILM = new URLSearchParams( location.search ).has( 'film' );
let stepsPerFrame = 2, frameInc = 1;
let dropped = false, dropFrames = 0; // after the drop: the floor falls away and every ball and block falls with it
const zero = new THREE.Vector3( 0, 0, 0 ), far = new THREE.Vector3( 0, - 99, 0 );
function animate() {

	s += ( target - s ) * 0.08; // glide, so a jumpy mouse wheel still looks smooth
	if ( Math.abs( target - s ) < 0.0002 ) s = target;
	tick();

}
function tick() {

	world.timestep = 1 / 60;
	for ( let k = 0; k < stepsPerFrame; k ++ ) world.step();
	frame += frameInc;
	if ( dropped ) {

		if ( dropFrames === 0 ) world.removeCollider( floorCollider, true ); // the ground is gone: everything on it falls
		dropFrames ++;
		floor.position.y -= 0.004 * dropFrames; // the plate falls away too
		if ( floor.position.y < - 30 ) floor.visible = false;

	}

	// letters: free physics at the top of the page, then one after another they rise and line up
	const n = letters.length;
	letters.forEach( ( L, i ) => {

		let p = 0;
		const len = 0.28, start = 0.12 + i * ( ( 0.96 - 0.12 - len ) / Math.max( 1, n - 1 ) );
		p = ease( clamp01( ( s - start ) / len ) );

		if ( p > 0 && ! L.lifted ) {

			// take over: remember where the physics left it and make it a kinematic body (balls still bounce off it)
			const t0 = L.body.translation(), r0 = L.body.rotation();
			L.from.set( t0.x, t0.y, t0.z );
			L.fromQ.set( r0.x, r0.y, r0.z, r0.w );
			L.body.setBodyType( RAPIER.RigidBodyType.KinematicPositionBased, true );
			L.lifted = true;

		}
		if ( p === 0 && L.lifted ) {

			L.body.setBodyType( RAPIER.RigidBodyType.Dynamic, true );
			L.body.setLinvel( { x: 0, y: 0, z: 0 }, true );
			L.body.setAngvel( { x: 0, y: 0, z: 0 }, true );
			L.lifted = false;

		}
		if ( L.lifted ) {

			const bob = p >= 1 ? Math.sin( frame * 0.04 + i ) * 0.06 : 0;
			v.set( THREE.MathUtils.lerp( L.from.x, L.home, p ), THREE.MathUtils.lerp( L.from.y, LIFT_Y, p ) + Math.sin( Math.PI * p ) * 1.2 + bob, THREE.MathUtils.lerp( L.from.z, 0, p ) );
			q.slerpQuaternions( L.fromQ, idQ, p );
			L.body.setNextKinematicTranslation( v );
			L.body.setNextKinematicRotation( q );
			L.mesh.position.copy( v );
			L.mesh.quaternion.copy( q );

		} else {

			let t = L.body.translation();
			if ( t.y < - 3 ) {

				L.body.setTranslation( { x: L.home, y: 6, z: 0 }, true );
				L.body.setLinvel( { x: 0, y: 0, z: 0 }, true );
				L.body.setAngvel( { x: 0, y: 0, z: 0 }, true );
				t = L.body.translation();

			}
			const r = L.body.rotation();
			L.mesh.position.set( t.x, t.y, t.z );
			L.mesh.quaternion.set( r.x, r.y, r.z, r.w );

		}

	} );

	for ( const group of [ balls, blocks ] ) {

		group.bodies.forEach( ( b, i ) => {

			let t = b.translation();
			let gone = false;
			if ( t.y < - 3 ) {

				if ( dropped ) {

					b.setEnabled( false ); // fell out of the world: it does not come back
					gone = true;

				} else {

					b.setTranslation( { x: ( rand() - 0.5 ) * 1.2, y: 6 + rand() * 2, z: ( rand() - 0.5 ) * 0.8 }, true );
					b.setLinvel( { x: 0, y: 0, z: 0 }, true );
					t = b.translation();

				}

			}
			if ( dropped && dropFrames > 45 && b.isEnabled() ) b.setEnabled( false ); // any piece still wedged between the letters goes too
			if ( ! b.isEnabled() ) gone = true;
			const r = b.rotation();
			m.compose( gone ? far : v.set( t.x, t.y, t.z ), q.set( r.x, r.y, r.z, r.w ), gone ? zero : one );
			group.mesh.setMatrixAt( i, m );

		} );
		group.mesh.instanceMatrix.needsUpdate = true;

	}
	if ( frame >= 200 && ! shaken ) {

		shaken = true;
		shake();

	}

	// camera: slow orbit around the pile at the top, then glide inward and settle in front of the row
	const e = ease( clamp01( s / 0.9 ) );
	const a = ( - 0.3 + frame * 0.0012 ) * ( 1 - e );
	camPos.set( Math.sin( a ) * 10.2, 5.6, Math.cos( a ) * 10.2 ).lerp( v.set( 0, LIFT_Y, endDist ), e );
	camLook.set( 0, 0.9, 0 ).lerp( v.set( 0, LIFT_Y, 0 ), e );
	camera.position.copy( camPos );
	camera.lookAt( camLook );
	renderer.render( scene, camera );

}
if ( ! FILM ) renderer.setAnimationLoop( animate );

// ---------- film mode: a 25 s story at 30 fps, everything at 3x speed (6 physics steps per frame instead of 2) ----------
// 0-2.5 s the pile | 2.5-11 s camera moves in, the letters rise one by one | 11-14 s hold
// 14 s the floor falls away and every ball and block drops out | 17-25 s only the word is left, slow push-in
const FPS = 30, SECONDS = 25;
window.__film = {
	fps: FPS, frames: FPS * SECONDS,
	step( f ) {

		const t = f / FPS;
		stepsPerFrame = 6;
		frameInc = 3;
		s = clamp01( ( t - 2.5 ) / 8.5 );
		if ( t >= 14 ) dropped = true;
		tick();
		if ( t > 17 ) {

			const k = ease( clamp01( ( t - 17 ) / 8 ) );
			camera.position.z = endDist * ( 1 - 0.06 * k );

		}
		renderer.render( scene, camera );

	},
};
window.EXAMPLE = { renderer, scene, camera, ready: true, setScroll: ( x ) => ( target = s = x ) };
