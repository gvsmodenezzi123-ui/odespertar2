export interface DoorLink {
  fromRoom: string;
  toRoom: string;
  spawnX: number;
  spawnY: number;
  locked?: boolean;
}
