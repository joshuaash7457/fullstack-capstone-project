#!/usr/bin/env bash
# Creates the labels and user story issues. Safe to run more than once.
# Runs from the "Create user stories" workflow, or locally with the gh CLI.
set -euo pipefail

gh label create "new" --color 0E8A16 --description "New story, not yet refined" --force
gh label create "icebox" --color BFD4F2 --description "Not planned for now" --force
gh label create "technical debt" --color D93F0B --description "Engineering work users don't see" --force
gh label create "backlog" --color FBCA04 --description "Refined and ready to plan" --force

existing="$(gh issue list --state all --limit 500 --json title --jq '.[].title')"

story() { # story <label> <title> <role> <need> <benefit> <acceptance criteria>
  if grep -Fxq "$2" <<<"$existing"; then
    echo "Exists: $2"
    return
  fi
  gh issue create --title "$2" --label "$1" --body "**As a** $3
**I need** $4
**So that** $5

### Acceptance Criteria
\`\`\`gherkin
$6
\`\`\`"
}

story backlog "View all available gifts" "visitor" "to see every listed item" "I can find something I need" \
"Given items have been listed
When I open the Gifts page
Then I see each item's picture, name, category and condition"
story backlog "View the details of a gift" "visitor" "to open one item" "I can decide whether it suits me" \
"Given I am on the Gifts page
When I select an item
Then I see its description, condition, age and location"
story backlog "Search gifts by category" "visitor" "to filter items by category, condition and age" "I only see relevant items" \
"Given I am on the Search page
When I choose a category and search
Then I only see items in that category"
story backlog "Register an account" "visitor" "to create an account" "I can take part in the community" \
"Given I am not registered
When I submit my name, email and password
Then my account is created and I am logged in"
story backlog "Log in and log out" "registered user" "to log in securely" "only I can use my account" \
"Given I have an account
When I enter the correct email and password
Then I am logged in"
story new "Edit my profile" "registered user" "to change my name" "my details stay correct" \
"Given I am logged in
When I change my name and save
Then the new name is shown"
story new "Comment on a gift" "registered user" "to comment on an item" "I can ask the giver about it" \
"Given I am logged in
When I post a comment on an item
Then it appears on that item's page"
story icebox "Message a giver privately" "registered user" "to message the giver" "we can arrange a pickup" \
"Given I am logged in
When I send a message about an item
Then only the giver can read it"
story "technical debt" "Automate linting, tests and builds" "developer" "a CI/CD pipeline" "problems are caught before release" \
"Given I push a change
When the pipeline runs
Then linting, tests and image builds must all pass"
story "technical debt" "Containerize the services" "developer" "container images for each service" "the app runs the same everywhere" \
"Given Docker is installed
When I start the services
Then the whole app runs without other setup"
