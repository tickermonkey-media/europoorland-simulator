/* The same ranking and the same database as the first address of the game. */
import { onRequestPost as post } from '../../../../functions/api/ranking.js';
export const onRequestPost = ({ request, env }) => post({ request, env: { DB: env.DB_EUROPOOR } });
