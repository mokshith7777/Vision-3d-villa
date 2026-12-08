import * as THREE from 'three';
import { VILLA_MEASUREMENTS } from '../data/villaSchema';

export interface ColliderBox {
  mesh: THREE.Mesh;
  box: THREE.Box3;
  interactiveKey?: string;
}

export class VillaCollisionSystem {
  private colliders: ColliderBox[] = [];
  private readonly radius = 0.26;
  private readonly stepUp = 0.36;
  private readonly headClear = 0.18;

  public buildFromScene(scene: THREE.Scene): void {
    this.colliders = [];
    scene.updateMatrixWorld(true);

    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
      if (
        obj.geometry.type === 'PlaneGeometry' ||
        obj.geometry.type === 'CylinderGeometry' ||
        obj.geometry.type === 'SphereGeometry' ||
        obj.geometry.type === 'RingGeometry'
      ) {
        return;
      }

      const box = new THREE.Box3().setFromObject(obj);
      const size = new THREE.Vector3();
      box.getSize(size);

      if (size.y < 0.12) return;
      if (size.x > 12 && size.z > 8 && size.y < 0.65) return;

      const center = new THREE.Vector3();
      box.getCenter(center);
      if (center.x >= -8.5 && center.x <= -4.0 && center.z >= 0.0 && center.z <= 1.5 && size.y < 0.4) return;

      this.colliders.push({
        mesh: obj,
        box,
        interactiveKey: obj.userData?.interactiveKey
      });
    });
  }

  public getFloorHeight(x: number, z: number, currentFeetY: number): number {
    const { PLINTH_Y, F1_Y } = VILLA_MEASUREMENTS;

    if (x >= -8.4 && x <= -4.0 && z >= 0.0 && z <= 1.5) {
      const frac = Math.max(0, Math.min(1, (x - -8.3) / (-4.15 - -8.3)));
      return PLINTH_Y + (F1_Y - PLINTH_Y) * frac;
    }

    if (x >= -9.85 && x <= 11.95 && z >= -6.75 && z <= 6.75) {
      if (currentFeetY >= F1_Y - 0.8) return F1_Y;
      return PLINTH_Y;
    }

    if (x >= 9.8 && x <= 11.5 && z >= -2.2 && z <= 2.2 && currentFeetY < 1.8) {
      const t = Math.max(0, Math.min(1, (11.4 - x) / 1.5));
      return t * PLINTH_Y;
    }

    if (x >= 0.5 && x <= 4.3 && z >= 6.7 && z <= 8.4 && currentFeetY < 1.8) {
      const t = Math.max(0, Math.min(1, (8.3 - z) / 1.5));
      return 0.13 + t * (PLINTH_Y - 0.13);
    }

    if (x >= -10.1 && x <= 10.5 && z >= 7.9 && z <= 17.0) {
      return 0.13;
    }

    return 0.0;
  }

  public resolveHorizontal(
    x: number,
    z: number,
    feetY: number,
    eyeHeight: number,
    openStates: Record<string, boolean>
  ): { x: number; z: number } {
    let rx = Math.max(-13.6, Math.min(15.4, x));
    let rz = Math.max(-10.0, Math.min(18.5, z));

    const capMinY = feetY + this.stepUp;
    const capMaxY = feetY + eyeHeight + this.headClear;

    for (let iter = 0; iter < 2; iter++) {
      for (const col of this.colliders) {
        if (!col.mesh.visible) continue;
        if (col.interactiveKey && openStates[col.interactiveKey]) continue;

        const b = col.box;
        if (b.max.y <= capMinY || b.min.y >= capMaxY) continue;

        const cx = Math.max(b.min.x, Math.min(rx, b.max.x));
        const cz = Math.max(b.min.z, Math.min(rz, b.max.z));
        const dx = rx - cx;
        const dz = rz - cz;
        const distSq = dx * dx + dz * dz;

        if (distSq < this.radius * this.radius) {
          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            const push = this.radius - dist;
            rx += (dx / dist) * push;
            rz += (dz / dist) * push;
          } else {
            const pL = Math.abs(rx - b.min.x);
            const pR = Math.abs(b.max.x - rx);
            const pN = Math.abs(rz - b.min.z);
            const pS = Math.abs(b.max.z - rz);
            const m = Math.min(pL, pR, pN, pS);
            if (m === pL) rx = b.min.x - this.radius;
            else if (m === pR) rx = b.max.x + this.radius;
            else if (m === pN) rz = b.min.z - this.radius;
            else rz = b.max.z + this.radius;
          }
        }
      }
    }
    return { x: rx, z: rz };
  }
}
