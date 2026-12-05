export function subgroupPath(name: string) {
  // Browsers collapse bare dot segments, even when the dots are percent-encoded.
  const segment = name === "." || name === ".." ? name + ":" : encodeURIComponent(name);
  return "/subs/show/" + segment;
}
