/** Knowledge navigation only: no network, credentials, or production imports. */
import {readFile} from 'node:fs/promises';
import {resolve, relative, isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';

export const repositoryRoot = fileURLToPath(new URL('../', import.meta.url));
export function inside(root, path) {
  if (typeof path !== 'string' || !path || isAbsolute(path) || path.includes('\\')) throw new Error(`Invalid relative path: ${path}`);
  const target = resolve(root, path), rel = relative(root, target);
  if (rel === '..' || rel.startsWith('../') || rel.startsWith('..\\') || isAbsolute(rel)) throw new Error(`Path escapes repository: ${path}`);
  return target;
}
function mergeById(baseList = [], deltaList = []) {
  const byId = new Map(baseList.map(item => [item.id, item]));
  for (const item of deltaList) byId.set(item.id, item);
  return [...byId.values()];
}
export async function loadGraph(root = repositoryRoot) {
  const pointer = JSON.parse(await readFile(inside(root, 'knowledge/current.json'), 'utf8'));
  const raw = JSON.parse(await readFile(inside(root, `knowledge/${pointer.graph}`), 'utf8'));
  let graph = raw;
  if (raw.baseGraph) {
    const base = JSON.parse(await readFile(inside(root, `knowledge/${raw.baseGraph}`), 'utf8'));
    const nodes = mergeById(base.nodes, raw.nodes);
    const blobs = new Map(nodes.filter(n => n.kind === 'file').map(n => [n.path, n.gitBlobSha]));
    const syncRefs = refs => refs.map(r => blobs.has(r.path) && r.gitBlobSha !== blobs.get(r.path) ? {...r, gitBlobSha: blobs.get(r.path)} : r);
    graph = {
      ...base,
      ...raw,
      nodes: nodes.map(n => ({...n, refs: syncRefs(n.refs)})),
      edges: mergeById(base.edges, raw.edges).map(e => ({...e, refs: syncRefs(e.refs)}))
    };
  }
  if (pointer.snapshotId !== graph.snapshotId || pointer.sourceCommit !== graph.source?.commit) throw new Error('Pointer and snapshot identity differ');
  return {pointer, graph};
}
export function findNode(graph, input) {
  return graph.nodes.find(n => n.id === input || n.id === `file:${input}` || n.id === `module:${input}` || n.id === `host:${input}`);
}
export function identity(graph) {
  return {snapshotId:graph.snapshotId, sourceCommit:graph.source.commit, projectVersion:graph.source.projectVersion,
    knowledgeVersion:graph.knowledgeVersion, note:'Frozen knowledge. Run node knowledge/check.mjs before treating it as current.'};
}
