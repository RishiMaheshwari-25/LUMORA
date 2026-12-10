export const toRel = (p) => String(p).replace(/^\/+/, '')
export const toAbs = (p) => '/' + toRel(p)

const BINARY = /\.(png|jpe?g|gif|webp|ico|bmp|woff2?|ttf|eot|pdf|zip|mp[34])$/i
export const isBinary = (p) => BINARY.test(p)

// Flat paths -> nested tree: [{name, path, children?}]
export function buildTree(paths) {
  const root = []
  for (const p of paths) {
    let level = root
    const parts = toRel(p).split('/')
    parts.forEach((name, i) => {
      const path = parts.slice(0, i + 1).join('/')
      let node = level.find((n) => n.name === name)
      if (!node) {
        node = i < parts.length - 1 ? { name, path, children: [] } : { name, path }
        level.push(node)
      }
      level = node.children || []
    })
  }
  const sort = (nodes) => {
    nodes.sort((a, b) => (!!b.children - !!a.children) || a.name.localeCompare(b.name))
    nodes.forEach((n) => n.children && sort(n.children))
  }
  sort(root)
  return root
}
