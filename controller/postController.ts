import * as db from "../fake-db";

// Make calls to your db from this file!
async function getPosts(n = 5, sub = undefined) {
  return db.getPosts(n, sub).map((post) => ({
    ...post,
    creatorName: db.getUser(post.creator)?.uname,
  }));
}

export { getPosts };

export { getPost, addComment, addPost, getSubs } from "../fake-db";