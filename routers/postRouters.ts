import express, { Request, Response } from "express";
import * as database from "../controller/postController";
import { ensureAuthenticated } from "../middleware/checkAuth";
import { subgroupPath } from "./subgroupPath";

const router = express.Router();
const webLinkPrefix = /^https?:\/\//i;

function readText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function readPostFields(body: Record<string, unknown> = {}) {
  return {
    title: readText(body.title),
    link: readText(body.link),
    description: readText(body.description),
  };
}

function validatePost({ title, link, description }: ReturnType<typeof readPostFields>) {
  if (!title || (!link && !description)) {
    return "Enter a title and at least a link or a description.";
  }
  if (link && !webLinkPrefix.test(link)) {
    return "Enter a link that starts with http:// or https://.";
  }
}

function findPost(req: Request, res: Response) {
  const post = database.getPost(Number(req.params.postid));
  if (!post) {
    res.status(404).send("Post not found.");
  }
  return post;
}

function findOwnedPost(req: Request, res: Response) {
  const post = findPost(req, res);
  if (post && (!req.user || post.creator?.id !== req.user.id)) {
    res.status(403).send("Only the post author can make this change.");
    return;
  }
  return post;
}

router.get("/", (req, res) => {
  const posts = database.getPosts(20, undefined, req.user?.id);
  res.render("posts", { posts, user: req.user });
});

router.get("/create", ensureAuthenticated, (req, res) => {
  res.render("createPosts", {
    post: { title: "", link: "", description: "", subgroup: "" },
    error: undefined,
  });
});

router.post("/create", ensureAuthenticated, (req, res) => {
  const fields = readPostFields(req.body ?? {});
  const subgroup = readText(req.body?.subgroup);
  const error = validatePost(fields) || (!subgroup ? "Enter a subgroup." : undefined);

  if (error) {
    return res.status(400).render("createPosts", {
      post: { ...fields, subgroup },
      error,
    });
  }

  const post = database.addPost(fields.title, fields.link, req.user!.id, fields.description, subgroup);
  res.redirect("/posts/show/" + post.id);
});

router.get("/show/:postid", (req, res) => {
  const post = findPost(req, res);
  if (!post) return;

  const user = req.user;
  const link = webLinkPrefix.test(post.link) ? post.link : "";
  res.render("individualPost", {
    post: { ...post, ...database.getVoteSummary(post.votes, user?.id) },
    link,
    user,
  });
});

router.get("/edit/:postid", ensureAuthenticated, (req, res) => {
  const post = findOwnedPost(req, res);
  if (!post) return;

  res.render("createPosts", { post, error: undefined });
});

router.post("/edit/:postid", ensureAuthenticated, (req, res) => {
  const post = findOwnedPost(req, res);
  if (!post) return;

  const fields = readPostFields(req.body ?? {});
  const error = validatePost(fields);
  if (error) {
    return res.status(400).render("createPosts", { post: { ...post, ...fields }, error });
  }

  database.editPost(post.id, fields);
  res.redirect("/posts/show/" + post.id);
});

router.get("/deleteconfirm/:postid", ensureAuthenticated, (req, res) => {
  const post = findOwnedPost(req, res);
  if (!post) return;

  res.render("deletePost", { post });
});

router.post("/delete/:postid", ensureAuthenticated, (req, res) => {
  const post = findOwnedPost(req, res);
  if (!post) return;

  const decision = req.body?.decision;
  if (decision === "cancel") {
    return res.redirect("/posts/show/" + post.id);
  }
  if (decision !== "delete") {
    return res.status(400).send("Choose Delete or Cancel.");
  }

  database.deletePost(post.id);
  res.redirect(subgroupPath(post.subgroup));
});

router.post("/comment-create/:postid", ensureAuthenticated, (req, res) => {
  const post = findPost(req, res);
  if (!post) return;

  const description = readText(req.body?.description);
  if (!description) {
    return res.status(400).send("Enter a comment.");
  }

  database.addComment(post.id, req.user!.id, description);
  res.redirect("/posts/show/" + post.id);
});

router.post("/vote/:postid", ensureAuthenticated, (req, res) => {
  const post = findPost(req, res);
  if (!post) return;

  const value = req.body?.setvoteto;
  const vote = typeof value === "string" && /^(?:\+?1|-1|0)$/.test(value)
    ? Number(value)
    : value;
  if (vote !== -1 && vote !== 0 && vote !== 1) {
    return res.status(400).send("Set the vote to +1, -1, or 0.");
  }

  database.setVote(post.id, req.user!.id, vote);
  res.redirect("/posts/show/" + post.id);
});

export default router;
