// @ts-nocheck
import express from "express";
import * as database from "../controller/postController";
const router = express.Router();
import { ensureAuthenticated } from "../middleware/checkAuth";

router.get("/", async (req, res) => {
  const posts = await database.getPosts(20);
  const user = await req.user;
  res.render("posts", { posts, user });
});

router.get("/create", ensureAuthenticated, (req, res) => {
  res.render("createPosts");
});

router.post("/create", ensureAuthenticated, async (req, res) => {
  const { title, link, description, subgroup } = req.body;

  const postTitle = typeof title === "string" ? title.trim() : "";
  const postLink = typeof link === "string" ? link.trim() : "";
  const postDescription =
      typeof description === "string" ? description.trim() : "";
  const postSubgroup = typeof subgroup === "string" ? subgroup.trim() : "";

  if (!postTitle || !postSubgroup || (!postLink && !postDescription)) {
    return res.status(400).send(
        "Enter a title, a subgroup, and at least a link or a description."
    );
  }

  const user = await req.user;
  const post = database.addPost(
      postTitle,
      postLink,
      user.id,
      postDescription,
      postSubgroup
  );

  res.redirect(`/posts/show/${post.id}`);
});

router.get("/show/:postid", async (req, res) => {
  const post = await database.getPost(req.params.postid);

  if (!post) {
    return res.status(404).send("Post not found.");
  }

  const link = /^https?:\/\//i.test(post.link) ? post.link : "";

  res.render("individualPost", { post, link, user: await req.user });
});

router.get("/edit/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
});

router.post("/edit/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
});

router.get("/deleteconfirm/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
});

router.post("/delete/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
});

router.post(
    "/comment-create/:postid",
    ensureAuthenticated,
    async (req, res) => {
      const post = await database.getPost(req.params.postid);

      if (!post) {
        return res.status(404).send("Post not found.");
      }

      const description =
          typeof req.body.description === "string"
              ? req.body.description.trim()
              : "";

      if (!description) {
        return res.status(400).send("Enter a comment.");
      }

      const user = await req.user;
      database.addComment(post.id, user.id, description);

      res.redirect(`/posts/show/${post.id}`);
    }
);

export default router;