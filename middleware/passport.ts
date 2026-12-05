import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import {
  getUserByEmailIdAndPassword,
  getUserById,
} from "../controller/userController";

declare global {
  namespace Express {
    interface User {
      id: number;
      uname: string;
    }
  }
}

const localLogin = new LocalStrategy(
  {
    usernameField: "uname",
    passwordField: "password",
  },
  (uname, password, done) => {
    const user = getUserByEmailIdAndPassword(uname, password);
    return user
      ? done(null, user)
      : done(null, false, {
          message: "Your login details are not valid. Please try again.",
        });
  }
);

passport.serializeUser<number>((user, done) => {
  done(null, user.id);
});

passport.deserializeUser<number>((id, done) => {
  const user = getUserById(id);
  done(null, user ?? false);
});

export default passport.use(localLogin);
