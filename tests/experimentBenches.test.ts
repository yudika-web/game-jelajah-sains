import { describe, expect, it } from 'vitest';
import { Box3, FrontSide, Group, Mesh, Raycaster, Vector3 } from 'three';
import { addExperimentBench, type ExperimentBench } from '../src/engine/experimentBenches';

const stations: ExperimentBench[] = ['particleBench','separationBench','reactionBench',
  'corrosionBench','inheritanceBench','fermentationBench'];

describe.each(stations)('%s', id => {
  it('rests on the tabletop, fits inside the obstacle and exposes the mission on the actual surface', () => {
    const root = addExperimentBench(new Group(), id, 4, .905, -7);
    const meshes = root.children.filter(node=>node instanceof Mesh);
    expect(meshes).toHaveLength(1);
    const [mesh] = meshes;
    expect(mesh.material.transparent).toBe(false);
    expect(mesh.material.side).toBe(FrontSide);
    const box = new Box3().setFromObject(root);
    expect(box.min.y).toBeCloseTo(.905,5);
    expect(box.max.y).toBeLessThan(1.9);
    expect(box.min.x).toBeGreaterThan(4-.75);
    expect(box.max.x).toBeLessThan(4+.75);
    expect(box.min.z).toBeGreaterThan(-7-.325);
    expect(box.max.z).toBeLessThan(-7+.325);
    // The near side is the player's approach. Check both halves of the station.
    const offset = id === 'inheritanceBench' ? .47 : .24;
    for (const dx of [-offset,offset]) {
      const ray = new Raycaster(new Vector3(4+dx,2,-6.6),new Vector3(0,-1,-.36).normalize());
      expect(ray.intersectObject(root,true)[0]?.object.userData.place).toBe(id);
    }
  });
});
