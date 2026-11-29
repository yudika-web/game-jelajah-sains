import * as THREE from 'three';
import { environmentObstacle, environmentScenarios, type EnvironmentId } from '../data/environmentScenarios';

export function buildEnvironmentStation(root: THREE.Group, id: EnvironmentId) {
  const { capacity, initial, place } = environmentScenarios[id];
  const { x, z, width, depth } = environmentObstacle(id);
  const group = new THREE.Group();
  group.name = 'model-' + place.id;
  group.position.set(x, 0, z);
  root.add(group);
  const frame = new THREE.MeshLambertMaterial({ color: '#53694f' });
  const face = new THREE.MeshLambertMaterial({ color: '#d7e4cf' });
  const ink = new THREE.MeshBasicMaterial({ color: place.color });
  function box(w: number, h: number, d: number, position: [number, number, number], material: THREE.Material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(...position);
    mesh.userData.place = place.id;
    group.add(mesh);
    return mesh;
  }
  box(width, .12, depth, [0, .81, 0], frame);
  for (const side of [-.56, .56]) box(.14, .75, .34, [side, .375, 0], frame);
  box(.98, .61, .14, [0, 1.18, -.07], face);
  const fill = box(.74, .46, .045, [0, 1.18, .018], ink);
  for (const height of [.95, 1.18, 1.41]) box(.053, .016, .035, [.41, height, .018], frame);
  function update(stored: number) {
    const fraction = stored / capacity;
    fill.visible = fraction > 0;
    fill.scale.y = fraction;
    fill.position.y = .95 + .23 * fraction;
    return fraction;
  }
  update(initial);
  return { id, update };
}
