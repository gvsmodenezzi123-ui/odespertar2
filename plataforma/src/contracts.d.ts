export type CombatPhase =
  | 'IDLE'
  | 'WINDUP'
  | 'ACTIVE'
  | 'FOLLOW_THROUGH'
  | 'RECOVERY'
  | 'STAGGER';

export interface FrameData {
  windupMs: number;
  activeMs: number;
  followThroughMs: number;
  recoveryMs: number;
  hitstopFrames: number;
  shakeMag: number;
  knockbackX: number;
  knockbackY: number;
  cancelDashAtRatio: number;
  cancelJumpAtRatio: number;
}

export interface BossLimbRig {
  id: 'HEAD' | 'JAW' | 'ARM_L' | 'CLAW_L' | 'ARM_R' | 'CLAW_R';
  pivotX: number;
  pivotY: number;
  angle: number;
  scaleX: number;
  scaleY: number;
  hp: number;
  maxHp: number;
  armor: number;
  flashFrames: number;
  state: 'IDLE' | 'TELEGRAPH' | 'STRIKE' | 'RECOVER' | 'BROKEN';
}

export interface TensionDrainConfig {
  baseDrainPerSec: number;
  idlePenaltyMultiplier: number;
  hitRefundFlat: number;
  minFloorOutsideCombat: number;
}
