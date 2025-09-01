// auth/utils/hash.util.ts
import * as bcrypt from 'bcrypt';
export const hash = (v: string) => bcrypt.hash(v, 10);
export const verify = (v: string, h: string) => bcrypt.compare(v, h);
