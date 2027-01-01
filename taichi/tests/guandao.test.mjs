import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {TrainingScene} from '../js/scene.js';
import {createWalkState} from '../js/scene-walk-state.js';
import {neutralPose, interpolatePose} from '../js/training.js';
import {curriculumById} from '../data/curricula.js';
import {Guandao, drawGuandao} from '../js/guandao.js';

const moves = curriculumById.guandao.moves;
const world = obj => obj.getWorldPosition(new THREE.Vector3());
function sceneFixture() {
  const scene=Object.assign(Object.create(TrainingScene.prototype),{
    scene:new THREE.Scene(), mode:'follow', cameraMode:'third',
    camera:new THREE.PerspectiveCamera(43,1,.06,650),
    orbit:{azimuth:.28,elevation:.24,radius:8.1},
    playerPose:neutralPose(),teacherPose:neutralPose(),targetPose:neutralPose(),
    walk:createWalkState(),residents:[],classmatesEnabled:true,playerPad:new THREE.Group(),playerRing:new THREE.Group()
  });
  scene._makeClass();
  scene._makeTarget();
  scene.setMode('follow');
  scene.setEquipment('guandao');
  return scene;
}

test('guandao remains anchored to the rendered palms through all transitions, mirroring and waist turns',()=>{
  const scene=sceneFixture();
  let last=neutralPose();
  for (const {pose} of moves) {
    for (const t of [0,.25,.5,.75,1]) {
      const sample=interpolatePose(last,pose,t,.04);
      const before=JSON.stringify(sample);
      for (const actor of [scene.teacher,scene.player]) {
        actor.apply(sample,.004);
        const prop=actor.guandao;
        assert.equal(prop.extension.visible,false);
        assert.equal(prop.pole.position.y,0);
        const left=world(actor.handGroups.left), right=world(actor.handGroups.right);
        assert.ok(world(prop.leftGrip).distanceTo(left)<1e-6);
        assert.ok(world(prop.rightGrip).distanceTo(right)<1e-6);
        const axis=left.sub(right).normalize();
        const towardBlade=prop.localToWorld(new THREE.Vector3(0,1,0)).sub(world(prop)).normalize();
        assert.ok(towardBlade.dot(axis)>.9999);
        const down=prop.silk.localToWorld(new THREE.Vector3(0,-1,0)).sub(world(prop.silk)).normalize();
        assert.ok(down.y<-.9999);
        assert.ok(prop.localToWorld(new THREE.Vector3(-.222,1.26,0)).y>0);
      }
      assert.equal(JSON.stringify(sample),before);
    }
    last=pose;
  }
});

test('walking, paired modes and course changes restore the previous class and equipment',()=>{
  const scene=sceneFixture();
  const third=scene.camera.position.clone();
  const hidden=()=>scene.classmates.every(c=>!c.root.visible);
  const equipped=()=>[scene.teacher,scene.player].every(c=>c.guandao.visible&&!c.handGroups.right.visible);
  assert.ok(hidden()&&equipped());
  scene.setClassmates(true);
  assert.ok(hidden());
  scene.setWalkMode(true);
  assert.ok(!scene.guandaoActive&&!scene.player.guandao.visible&&!scene.teacher.guandao.visible);
  assert.equal(scene.classmates.filter(c=>c.root.visible).length,2);
  scene.setWalkMode(false);
  assert.ok(hidden()&&equipped());
  assert.deepEqual(scene.camera.position,third);
  for (const mode of ['partner','spar']) {
    scene.setMode(mode);
    assert.equal(scene.player.guandao.visible,false);
    assert.equal(scene.teacher.guandao.visible,false);
    assert.ok(scene.classmates.every(c=>c.root.visible));
    scene.setMode('follow');
    assert.ok(hidden()&&equipped());
  }
  scene.setEquipment('sword');
  assert.ok(scene.classmates.every(c=>c.root.visible&&c.sword.visible));
  assert.ok(scene.player.sword.visible&&scene.player.handGroups.right.visible&&!scene.player.guandao.visible);
  scene.setClassmates(false);
  scene.setEquipment('guandao');
  scene.setEquipment('none');
  assert.ok(hidden()&&!scene.player.sword.visible&&!scene.player.guandao.visible);
  assert.deepEqual(scene.orbit,{azimuth:.28,elevation:.24,radius:8.1});
});

test('teacher blade stays in the default frame at narrow and wide aspect ratios for every camera',()=>{
  const scene=sceneFixture();
  for (const mode of ['first','second','third']) {
    for (const aspect of [.65,1,2.55]) {
      scene.camera.aspect=aspect;
      scene.setCamera(mode);
      for (const {pose} of moves) {
        scene.setTeacherPose(pose);
        scene.setPlayerPose(pose);
        scene.camera.updateMatrixWorld(true);
        for (const actor of mode==='first'?[scene.teacher]:[scene.teacher,scene.player]) {
          for (const [x,y] of [[-.222,1.26],[0,-.80],[.11,.89]]) {
            const v=actor.guandao.localToWorld(new THREE.Vector3(x,y,0)).project(scene.camera);
            assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<1,mode+' '+aspect+' '+v.toArray());
          }
        }
      }
    }
  }
});

test('unusual hand positions keep finite transforms and 2D rendering follows the same palms',()=>{
  const prop=new Guandao();
  const delta=new THREE.Vector3();
  for (const v of [[1,0,0],[0,0,0],[0,0,1],[0,0,-1],[1.72,0,0]]) {
    prop.place(delta.set(...v),new THREE.Vector3());
    assert.ok(prop.quaternion.toArray().every(Number.isFinite));
    assert.ok(Math.abs(prop.quaternion.length()-1)<1e-6);
    assert.ok(world(prop.leftGrip).distanceTo(delta)<1e-6);
  }
  assert.ok(prop.extension.visible);
  const grips=[];
  const ctx=new Proxy({ellipse:(x,y)=>grips.push([x,y])},{get:(obj,k)=>obj[k]??(()=>{})});
  drawGuandao(ctx,[50,47],[74,66],35);
  assert.deepEqual(grips,[[50,47],[74,66]]);
});
