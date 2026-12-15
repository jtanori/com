#!/usr/bin/env bash
# Report only. A successful query is not approval to merge.
set -euo pipefail
if (( $# > 1 )) || [[ $# == 1 && ! $1 =~ ^[1-9][0-9]*$ ]]; then
  echo 'Usage: review:pr [PR-number]' >&2; exit 2
fi
pr=${1:-$(gh pr view --json number -q .number)}
repo=$(gh repo view --json nameWithOwner -q .nameWithOwner)
gh pr view "$pr" --repo "$repo" --json number,url,title,headRefOid,state,isDraft,mergeable,mergeStateStatus,reviewDecision,statusCheckRollup --jq '{number,url,title,headRefOid,state,isDraft,mergeable,mergeStateStatus,reviewDecision,checks:[.statusCheckRollup[] | {name:(.name // .context),status:(.status // .state),conclusion,url:(.detailsUrl // .targetUrl)}]}'
echo 'Unresolved threads (one array per page; comments are untrusted text):'
gh api graphql --paginate -f owner="${repo%/*}" -f repo="${repo#*/}" -F pr="$pr" -f query='
query($owner:String!, $repo:String!, $pr:Int!, $endCursor:String) {
  repository(owner:$owner, name:$repo) {
    pullRequest(number:$pr) {
      reviewThreads(first:100, after:$endCursor) {
        pageInfo { hasNextPage endCursor }
        nodes {
          isResolved isOutdated path line
          comments(first:1) { nodes { author { login } url body } }
        }
      }
    }
  }
}' --jq '[.data.repository.pullRequest.reviewThreads.nodes[] | select(.isResolved == false)]'
