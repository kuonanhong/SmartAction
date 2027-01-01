import * as THREE from '../vendor/three.module.js';

// The shaft runs along local +Y, from the right palm towards the left palm.
// These contours are shared by the WebGL and low-power canvas renderers.
const pole = '#5b231f', bronze = '#eeb756', jade = '#115853', silk = '#d52d22';
const BLADE = new THREE.Shape()
  .moveTo(-.044,.623).quadraticCurveTo(-.058,.79,-.098,.875)
  .lineTo(-.149,.843).quadraticCurveTo(-.15,.919,-.126,.963)
  .quadraticCurveTo(-.09,1.086,-.222,1.26)
  .bezierCurveTo(.031,1.176,.167,.987,.101,.787)
  .quadraticCurveTo(.072,.704,.046,.623).closePath();
const EDGE = new THREE.Shape()
  .moveTo(.034,.663).bezierCurveTo(.122,.89,.104,1.053,-.222,1.26)
  .bezierCurveTo(.031,1.176,.167,.987,.101,.787)
  .quadraticCurveTo(.072,.704,.046,.663).closePath();
const INLAY = new THREE.Shape()
  .moveTo(-.04,.64).quadraticCurveTo(-.04,.79,-.086,.928)
  .quadraticCurveTo(-.041,.94,-.084,1.057)
  .quadraticCurveTo(.005,.963,-.001,.867)
  .lineTo(.025,.896).quadraticCurveTo(.037,.785,.034,.64).closePath();
const faces = [[BLADE,'#8ab6bc'],[EDGE,'#fafcfa'],[INLAY,jade]];
const ribbons = new THREE.Shape()
  .moveTo(-.02,0).lineTo(.021,0).quadraticCurveTo(.03,-.109,.073,-.231)
  .lineTo(.018,-.197).lineTo(.012,-.277).lineTo(-.022,-.205)
  .lineTo(-.067,-.242).quadraticCurveTo(-.017,-.148,-.02,0).closePath();

// Bake coloured trim and silhouettes into one static mesh. Students share
// geometry and materials, so each pole only adds one rigid draw + its silk.
function buildPole() {
  const vertices = [], normals = [], colors = [];
  function part(geometry, color) {
    const {position, normal} = geometry.attributes, tint = new THREE.Color(color);
    const count = geometry.index?.count ?? position.count;
    for (let i=0; i<count; i++) {
      const k=geometry.index ? geometry.index.getX(i) : i;
      vertices.push(position.getX(k),position.getY(k),position.getZ(k));
      normals.push(normal.getX(k),normal.getY(k),normal.getZ(k));
      colors.push(tint.r,tint.g,tint.b);
    }
    geometry.dispose();
  }
  function band(y, length, radius, color, top=radius) {
    part(new THREE.CylinderGeometry(top,radius,length,12).translate(0,y,0), color);
  }
  band(-.045,1.4,.024,pole);
  band(-.71,.087,.032,bronze);
  band(-.776,.052,.012,bronze,.03);
  band(-.71,.041,.033,jade);
  for (const y of [-.618,-.584,.476,.51]) band(y,.017,.027,bronze);
  band(.569,.092,.037,jade,.058);
  band(.529,.018,.045,bronze);
  band(.615,.042,.055,bronze,.105);
  band(.646,.024,.088,jade,.053);
  band(.658,.014,.059,bronze);
  part(new THREE.ExtrudeGeometry(BLADE,{depth:.024,bevelEnabled:false,curveSegments:12}).translate(0,0,-.012),faces[0][1]);
  for (const side of [-1,1]) {
    for(const [shape,color] of faces.slice(1)) {
      part(new THREE.ShapeGeometry(shape,12).translate(0,0,side*.013),color);
    }
    part(new THREE.TorusGeometry(.036,.008,5,20).translate(-.014,.796,side*.014),bronze);
  }
  const geometry = new THREE.BufferGeometry();
  for (const [key,array] of [['position',vertices],['normal',normals],['color',colors]]) {
    geometry.setAttribute(key,new THREE.Float32BufferAttribute(array,3));
  }
  return geometry;
}

let poleGeometry, poleMaterial, silkGeometry, silkMaterial, gripGeometry, extensionGeometry, extensionMaterial;
export class Guandao extends THREE.Group {
  constructor(skin) {
    super();
    poleGeometry ??= buildPole();
    poleMaterial ??= new THREE.MeshStandardMaterial({
      vertexColors:true, side:THREE.DoubleSide, roughness:.4, metalness:.17
    });
    silkGeometry ??= new THREE.ShapeGeometry(ribbons);
    silkMaterial ??= new THREE.MeshStandardMaterial({color:silk,side:THREE.DoubleSide,roughness:.9});
    gripGeometry ??= new THREE.LatheGeometry([
      [0,-.054],[.036,-.054],[.045,-.043],[.04,-.027],[.048,-.012],
      [.041,.002],[.048,.016],[.04,.029],[.044,.044],[.036,.054],[0,.054]
    ].map(([x,y])=>new THREE.Vector2(x,y)),10);
    extensionGeometry ??= new THREE.CylinderGeometry(.023,.023,1,12);
    extensionMaterial ??= new THREE.MeshStandardMaterial({color:pole});
    this.extension = new THREE.Mesh(extensionGeometry,extensionMaterial);
    this.pole = new THREE.Mesh(poleGeometry,poleMaterial);
    this.silk = new THREE.Mesh(silkGeometry,silkMaterial);
    this.silk.position.set(-.072,.608,.039);
    this.leftGrip = new THREE.Mesh(gripGeometry,skin);
    this.rightGrip = new THREE.Mesh(gripGeometry,skin);
    this.add(this.pole,this.silk,this.leftGrip,this.rightGrip,this.extension);
    this.axis = new THREE.Vector3();
    this.across = new THREE.Vector3();
    this.normal = new THREE.Vector3(0,0,1);
    this.basis = new THREE.Matrix4();
  }
  place(left,right) {
    const axis = this.axis.subVectors(left,right);
    const distance = axis.length();
    // Two coincident controller points have no direction. Keep the last
    // rotation until the hands separate instead of producing a singular frame.
    if (distance>.001) {
      axis.divideScalar(distance);
      const across = this.across.set(axis.y,-axis.x,0);
      if (across.lengthSq()<1e-6) across.set(1,0,0).addScaledVector(axis,-axis.x);
      across.normalize();
      this.normal.crossVectors(across,axis);
      this.quaternion.setFromRotationMatrix(this.basis.makeBasis(across,axis,this.normal));
    }
    this.position.copy(left).lerp(right,.5);
    this.leftGrip.position.y=distance*.5;
    this.rightGrip.position.y=-distance*.5;
    // Keep the demonstration model rigid. Only extend the shaft for an
    // out-of-range custom pose, never stretch the blade or move either palm.
    const excess = Math.max(0,distance*.5-.47);
    const extraLength=distance*.5+excess-.59;
    this.extension.visible=extraLength>0;
    if (this.extension.visible) {
      this.extension.scale.y=extraLength;
      this.extension.position.y=excess-.74-extraLength/2;
    }
    this.pole.position.y=excess;
    this.silk.position.y=.608+excess;
    // Counter-rotate the hanging cloth. Waist yaw and whole-avatar mirror are
    // inherited from the upper body and do not change the vertical direction.
    this.silk.quaternion.copy(this.quaternion).invert();
  }
}

const outlines = [...faces,[ribbons,silk]].map(([path,color])=>[path.getPoints(12),color]);
function fillOutline(ctx,[points,color],line=false) {
  ctx.beginPath();
  ctx.moveTo(points[0].x,points[0].y);
  for (let i=1;i<points.length;i++) ctx.lineTo(points[i].x,points[i].y);
  ctx.closePath();
  ctx.fillStyle=color;
  ctx.fill();
  if(line){ctx.lineWidth=.014;ctx.strokeStyle='#234944';ctx.stroke();}
}
export function drawGuandao(ctx,left,right,scale) {
  const dx=left[0]-right[0],dy=left[1]-right[1];
  const angle=Math.atan2(dx,-dy);
  ctx.save();
  ctx.translate((left[0]+right[0])/2,(left[1]+right[1])/2);
  ctx.rotate(angle);
  ctx.scale(scale,-scale);
  ctx.fillStyle=pole;
  const half=Math.hypot(dx,dy)/scale/2;
  const bottom=Math.min(-.76,-half-.14);
  ctx.fillRect(-.024,bottom,.048,.63+Math.max(0,half-.47)-bottom);
  ctx.fillStyle=bronze;
  ctx.fillRect(-.034,bottom-.04,.068,.14);
  ctx.translate(0,Math.max(0,half-.47));
  ctx.fillRect(-.056,.49,.112,.14);
  ctx.fillRect(-.103,.59,.206,.055);
  fillOutline(ctx,outlines[0],true);
  fillOutline(ctx,outlines[1]);
  fillOutline(ctx,outlines[2]);
  ctx.translate(-.069,.59);
  ctx.rotate(angle);
  fillOutline(ctx,outlines[3]);
  ctx.restore();
  ctx.fillStyle='#efc095';
  for(const [x,y] of [left,right]) {
    ctx.beginPath();ctx.ellipse(x,y,.05*scale,.059*scale,angle,0,Math.PI*2);ctx.fill();
  }
}
