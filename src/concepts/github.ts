import { GitHubIssueJson } from "../api/types/GitHubApiTypes";

export type GitHubIssueList = {
  issues: GitHubIssueJson[];
  hostedOnGithub: boolean;
};
