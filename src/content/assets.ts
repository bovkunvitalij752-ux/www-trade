// Project-page deployments live below a repository path; custom domains use an empty prefix.
export const assetPath=(path:string)=>`${process.env.NEXT_PUBLIC_BASE_PATH??''}${path}`;
