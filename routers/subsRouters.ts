import express from "express";
import * as database from "../controller/postController";
import { subgroupPath } from "./subgroupPath";

const router = express.Router();

router.get("/list", (_req, res) => {
  const subs = database.getSubs()
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ name, href: subgroupPath(name) }));
  res.render("subs", { subs });
});

router.get("/show/:subname", (req, res) => {
  // Inspect the raw segment to distinguish the marker from encoded colons in names.
  const segment = req.path.split("/")[2];
  const subname = segment === ".:" || segment === "..:"
    ? segment.slice(0, -1)
    : req.params.subname;
  const posts = database.getPosts(20, subname, req.user?.id);
  res.render("sub", { subname, posts, user: req.user });
});

export default router;
