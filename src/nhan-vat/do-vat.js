// Đồ vật 3D dùng chung cho các trang theo hướng nhân vật (hiện có ve-hung.js).
// Đơn vị: chiều cao ảnh nhân vật = 1.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const kho = new Map();
export function mau(hex, nham = 0.42) {
  const k = hex + nham;
  if (!kho.has(k)) kho.set(k, new THREE.MeshPhysicalMaterial({ color: hex, roughness: nham, clearcoat: 0.35, clearcoatRoughness: 0.4 }));
  return kho.get(k);
}
export const vang = new THREE.MeshPhysicalMaterial({ color: '#ff9d1c', roughness: 0.3, metalness: 0.1, clearcoat: 0.5 });
export const hop = (w, h, d, m, r = 0.012) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
export const cau = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), m);
export const o = (x, y, z, m) => { m.position.set(x, y, z); return m; };
export const nhom = (...c) => { const g = new THREE.Group(); g.add(...c); return g; };
// mon: một vật bay ra. xoay = góc nghỉ, quay = tốc độ tự quay quanh trục y
export const mon = (vat, x, y, z, { xoay = [0, 0, 0], quay = 0, tre = 0 } = {}) => {
  const g = new THREE.Group(); g.add(vat);
  g.userData = { nha: new THREE.Vector3(x, y, z), xoay, quay, tre, pha: x * 9 + y * 5 };
  return g;
};
export function xu(r) {
  const d = r * 0.26, than = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 56), vang);
  const vien = [1, -1].map((s) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r * 0.88, r * 0.1, 14, 56), vang); t.rotation.x = Math.PI / 2; t.position.y = s * d * 0.5; return t; });
  const g = nhom(than, ...vien); g.rotation.x = Math.PI / 2; return nhom(g);
}
export function clap() {
  const den = mau('#23264a'), trang = mau('#ffffff');
  const than = hop(0.21, 0.13, 0.03, den);
  const vach = (y, n) => nhom(o(0, y, 0, hop(0.21, 0.032, 0.032, den, 0.006)), ...[0, 1, 2, 3].map((i) => { const s = o(-0.078 + i * 0.052, y, 0.003, hop(0.022, 0.03, 0.031, trang, 0.003)); s.rotation.z = -0.35 * n; return s; }));
  const nap = vach(0.017, -1); nap.position.set(0.1, 0.1, 0); nap.children.forEach((c) => (c.position.x -= 0.1)); nap.userData.nap = true; nap.rotation.z = -0.35;
  const tamGiac = new THREE.Shape(); tamGiac.moveTo(-0.018, -0.026); tamGiac.lineTo(0.028, 0); tamGiac.lineTo(-0.018, 0.026); tamGiac.closePath();
  const phat = new THREE.Mesh(new THREE.ExtrudeGeometry(tamGiac, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.005, bevelSegments: 4 }), mau('#ffc533')); phat.position.z = 0.012;
  return nhom(than, vach(0.083, 1), nap, phat);
}
export const cuonSach = (m, w = 0.13, h = 0.18, d = 0.036) => nhom(o(0.004, 0, 0, hop(w - 0.008, h - 0.014, d - 0.012, mau('#fff6e2', 0.8), 0.003)), o(0, 0, d / 2 - 0.003, hop(w, h, 0.007, mau(m), 0.003)), o(0, 0, -d / 2 + 0.003, hop(w, h, 0.007, mau(m), 0.003)), o(-w / 2 + 0.003, 0, 0, hop(0.008, h, d, mau(m), 0.004)), o(0.006, 0.036, d / 2 + 0.001, hop(w * 0.6, 0.014, 0.004, mau('#ffffff'), 0.002)));
