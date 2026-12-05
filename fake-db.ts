interface User {
  id: number;
  uname: string;
  password: string;
}

interface Post {
  id: number;
  title: string;
  link: string;
  description: string;
  creator: number;
  subgroup: string;
  timestamp: number;
}

interface Comment {
  id: number;
  post_id: number;
  creator: number;
  description: string;
  timestamp: number;
}

export type VoteValue = -1 | 0 | 1;

export interface Vote {
  user_id: number;
  post_id: number;
  value: Exclude<VoteValue, 0>;
}

const users: Record<number, User> = {
  1: {
    id: 1,
    uname: "alice",
    password: "alpha",
  },
  2: {
    id: 2,
    uname: "theo",
    password: "123",
  },
  3: {
    id: 3,
    uname: "prime",
    password: "123",
  },
  4: {
    id: 4,
    uname: "leerob",
    password: "123",
  },
};

const posts: Record<number, Post> = {
  101: {
    id: 101,
    title: "Mochido opens its new location in Coquitlam this week",
    link: "https://dailyhive.com/vancouver/mochido-coquitlam-open",
    description:
        "New mochi donut shop, Mochido, is set to open later this week.",
    creator: 1,
    subgroup: "food",
    timestamp: 1643648446955,
  },
  102: {
    id: 102,
    title: "2023 State of Databases for Serverless & Edge",
    link: "https://leerob.io/blog/backend",
    description:
        "An overview of databases that pair well with modern application and compute providers.",
    creator: 4,
    subgroup: "coding",
    timestamp: 1642611742010,
  },
};

const comments: Record<number, Comment> = {
  9001: {
    id: 9001,
    post_id: 102,
    creator: 1,
    description: "Actually I learned a lot :pepega:",
    timestamp: 1642691742010,
  },
};

let votes: Vote[] = [
  { user_id: 2, post_id: 101, value: 1 },
  { user_id: 3, post_id: 101, value: 1 },
  { user_id: 4, post_id: 101, value: 1 },
  { user_id: 3, post_id: 102, value: -1 },
];

let nextPostId = Math.max(0, ...Object.keys(posts).map(Number)) + 1;
let nextCommentId = Math.max(0, ...Object.keys(comments).map(Number)) + 1;

function debug() {
  console.log("==== DB DEBUGING ====");
  console.log("users", users);
  console.log("posts", posts);
  console.log("comments", comments);
  console.log("votes", votes);
  console.log("==== DB DEBUGING ====");
}

function getUser(id: number): User | undefined {
  return users[id];
}

function getUserByUsername(uname: string) {
  return Object.values(users).find((user) => user.uname === uname);
}

function getVotesForPost(post_id: number) {
  return votes.filter((vote) => vote.post_id === post_id);
}

function setVote(post_id: number, user_id: number, value: VoteValue) {
  votes = votes.filter((vote) => vote.post_id !== post_id || vote.user_id !== user_id);
  if (value !== 0) {
    votes.push({ user_id, post_id, value });
  }
}

function decoratePost(post: Post) {
  return {
    ...post,
    creator: getUser(post.creator),
    votes: getVotesForPost(post.id),
    comments: Object.values(comments)
        .filter((comment) => comment.post_id === post.id)
        .map((comment) => ({ ...comment, creator: getUser(comment.creator) })),
  };
}

function getPosts(n = 5, sub?: string) {
  let allPosts = Object.values(posts);
  if (sub !== undefined) {
    allPosts = allPosts.filter((post) => post.subgroup === sub);
  }
  allPosts.sort((a, b) => b.timestamp - a.timestamp || b.id - a.id);
  return allPosts.slice(0, n);
}

function getPost(id: number) {
  if (!Object.prototype.hasOwnProperty.call(posts, id)) {
    return undefined;
  }

  return decoratePost(posts[id]);
}

function addPost(title: string, link: string, creator: number, description: string, subgroup: string) {
  const post: Post = {
    id: nextPostId++,
    title,
    link,
    description,
    creator,
    subgroup,
    timestamp: Date.now(),
  };
  posts[post.id] = post;
  return post;
}

function editPost(post_id: number, { title, link, description }: Pick<Post, "title" | "link" | "description">) {
  const post = posts[post_id];
  post.title = title;
  post.link = link;
  post.description = description;
}

function deletePost(post_id: number) {
  delete posts[post_id];
}

function getSubs() {
  return Array.from(new Set(Object.values(posts).map((post) => post.subgroup)));
}

function addComment(post_id: number, creator: number, description: string) {
  const comment: Comment = {
    id: nextCommentId++,
    post_id,
    creator,
    description,
    timestamp: Date.now(),
  };
  comments[comment.id] = comment;
  return comment;
}

export {
  debug,
  getUser,
  getUserByUsername,
  getPosts,
  getPost,
  addPost,
  editPost,
  deletePost,
  getSubs,
  addComment,
  decoratePost,
  getVotesForPost,
  setVote,
};
