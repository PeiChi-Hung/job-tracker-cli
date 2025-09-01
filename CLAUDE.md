# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Node.js CLI tool for managing job applications through GitHub Projects integration. The tool creates GitHub issues for job applications and manages them via GitHub's Projects V2 API with structured field tracking.

## Architecture

The codebase follows a modular CLI architecture:

- **`src/index.js`** - Main CLI entry point using Commander.js with one primary command:
  - `add` - Job application creation with interactive position selection when no position specified
- **`src/github.js`** - Core GitHub API integration handling the complete workflow:
  1. Creates GitHub issue with company name as title
  2. Adds issue to specified GitHub Project
  3. Updates all custom fields (position, platform, referral, status, date)
- **`src/config.js`** - Configuration management with environment variable loading and dynamic schema fetching from GitHub Projects V2 API
- **`bin/job-track.js`** - Executable entry point that imports the main module

## Key Dependencies

- **commander** - CLI command parsing and option handling
- **inquirer** - Interactive prompts with position selection and validation
- **axios** - HTTP client (available but GitHub CLI is preferred for API calls)
- **dotenv** - Environment variable management from .env file

## Development Commands

Since this is a CLI tool, there are no build, test, or lint scripts defined in package.json. Development workflow:

```bash
# Install dependencies
npm install

# Run the CLI locally during development
node bin/job-track.js add "Company Name" --position sde

# Test GitHub CLI integration (requires gh auth)
gh auth status
```

## Environment Setup

The application requires a `.env` file in the project root with:

```
USERNAME=your-github-username
REPO_NAME=your-repo-name
PROJECT_ID=your-github-project-id
```

## GitHub Integration Architecture

The tool integrates with GitHub through three main operations:
1. **Issue Creation** - Uses GitHub REST API via `gh api repos/*/issues`
2. **Project Addition** - Uses GraphQL mutation `addProjectV2ItemById`
3. **Field Updates** - Multiple GraphQL mutations `updateProjectV2ItemFieldValue` for each custom field

All GitHub API calls are executed via `execSync` with the GitHub CLI (`gh`) rather than direct HTTP requests, providing built-in authentication and error handling.

## Field Configuration

The `config.js` dynamically fetches field IDs and option IDs from the GitHub Project setup using GraphQL:
- **Position field** - Fetches available job positions from the project schema
- **Platform field** - Job application platforms (LinkedIn, Indeed, etc.)
- **Referral field** - Yes/No tracking for referral applications
- **Status field** - Application status tracking (todo, inProgress, done)
- **Date field** - Automatic date setting for application creation

The schema is fetched at runtime, making the tool adaptable to different GitHub Project configurations without code changes.

## Interactive Features

The CLI provides interactive prompts when required information is not provided:
- **Position Selection** - Dynamic list fetched from project schema with custom input option
- **Validation** - Input validation for required fields and project schema matching