import 'server-only';
import type {Firestore} from 'firebase-admin/firestore';
import {getServerEnv} from '../../env.mjs';
import {getAdminApp} from './admin';
import {BillingFirestore} from './billing-firestore';
export async function billingDb():Promise<Firestore>{const app=getAdminApp(),credential=app.options.credential,project=getServerEnv().FIREBASE_ADMIN_PROJECT_ID;if(!credential||!project)throw Error('billing-database-unavailable');return new BillingFirestore(project,credential) as unknown as Firestore;}
