import * as db from "../fake-db";

export const getUserByEmailIdAndPassword = (
  uname: string,
  password: string
) => {
  const user = db.getUserByUsername(uname);
  return user?.password === password ? user : null;
};

export const getUserById = db.getUser;
