// const { ensureAuthenticated } = require("../middleware/checkAuth");
import express from "express";
import * as database from "../controller/postController";
const router = express.Router();

router.get("/list", async (req, res) => {
  const subs = database.getSubs().sort((a, b) => a.localeCompare(b));
  res.render("subs", { subs });
});

router.get("/show/:subname", async (req, res) => {
  const { subname } = req.params;
  const posts = await database.getPosts(20, subname);
  res.render("sub", { subname, posts });
});

export default router;