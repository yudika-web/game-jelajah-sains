import {rimbaGatePosts} from '../data/rimbaRegion';

// The mesh and its glow share the same glass centre.
export const streetLamps=[[-3,2.47,7],[5,2.47,9],[-14,2.47,-3],[5,2.47,-7]] as const;
export const schoolLamps=[[-10.36,2.27,-5.19],[-7.64,2.27,-5.19]] as const;
export const gateLamps=rimbaGatePosts.map(({x,z})=>[x,2.65,z+.47] as const);
