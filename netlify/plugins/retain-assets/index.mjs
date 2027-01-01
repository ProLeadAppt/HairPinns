import { retainAssets } from './run.mjs';

export const onPostBuild = async ({ constants } = {}) => {
  await retainAssets({
    publishDir: constants?.PUBLISH_DIR,
    context: process.env.CONTEXT,
  });
};
