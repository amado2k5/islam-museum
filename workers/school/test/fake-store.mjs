// A stand-in for the publisher's store (publish.mjs, `awsStore`): a bucket that is a folder on disk, with a log of
// every call. It has the same five methods and, like the real one, no way to delete. Tests read `ops` to prove what
// a run wrote and what it left alone.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";

const walk = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)])) : []);

export function folderStore(root, bucket = "islam-museum-school-uat") {
  const ops = [];
  const at = (key) => join(root, key);
  return {
    bucket,
    root,
    ops,
    /** Only the calls that change the bucket. */
    writes: () => ops.filter((op) => op[0] !== "read" && op[0] !== "download"),
    keys: () => walk(root).map((f) => relative(root, f).split(sep).join("/")).sort(),
    read(key) {
      ops.push(["read", key]);
      return existsSync(at(key)) ? readFileSync(at(key), "utf8") : null;
    },
    write(key, text, options = {}) {
      ops.push(["write", key, options]);
      mkdirSync(dirname(at(key)), { recursive: true });
      writeFileSync(at(key), text);
    },
    putFile(file, key, options = {}) {
      ops.push(["putFile", key, options]);
      mkdirSync(dirname(at(key)), { recursive: true });
      cpSync(file, at(key));
    },
    upload(dir, prefix, files) {
      ops.push(["upload", prefix, files.length]);
      for (const f of files) {
        mkdirSync(dirname(at(prefix + f.path)), { recursive: true });
        cpSync(join(dir, f.path), at(prefix + f.path));
      }
    },
    download(prefix, dir) {
      ops.push(["download", prefix]);
      for (const file of walk(at(prefix))) {
        const to = join(dir, relative(at(prefix), file));
        mkdirSync(dirname(to), { recursive: true });
        cpSync(file, to);
      }
    },
  };
}
