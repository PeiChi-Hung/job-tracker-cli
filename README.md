# Job Application Tracker CLI

A command-line tool for efficiently managing job applications through GitHub Projects integration. Track your job search progress with structured data, automatic GitHub issue creation, and seamless project management.

## 🎯 Purpose

This CLI tool transforms your GitHub repository into a powerful job application tracking system by:

- **Automated Issue Creation**: Creates GitHub issues for each job application
- **Structured Data Management**: Uses GitHub Projects V2 for organized tracking
- **Dynamic Field Sync**: Automatically stays in sync with your project schema
- **Interactive Experience**: Provides guided prompts for easy data entry

## 🏗️ How It Works

```
Your Input → GitHub Issue → GitHub Project → Structured Tracking
```

1. **You run the CLI** with company and job details
2. **Tool creates GitHub issue** with the company name as title
3. **Automatically adds to your Project** with structured fields
4. **Updates custom fields** like position, platform, referral status, and date
5. **Your GitHub Project** becomes a visual dashboard of your job search

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- GitHub CLI (`gh`) installed and authenticated

### Step 1: GitHub Project Setup

**⚠️ IMPORTANT: Complete this setup before using the CLI**

#### 1.1 Install and Authenticate GitHub CLI (if needed)

```bash
# Install GitHub CLI
# macOS: brew install gh
# Windows: winget install --id GitHub.cli
# Linux: sudo apt install gh

# Authenticate
gh auth login
```

#### 1.2 Create GitHub Repository (if needed)

Create or use an existing repository where job application issues will be stored.

#### 1.3 Create GitHub Project V2

1. **Go to your repository** → **Projects** tab
2. **Click "Link a project"** → **"New project"** 
3. **Choose "Table" view** → **Name your project**

#### 1.4 Add Required Custom Fields

Your project **must** have these exact fields:

| Field Name | Type          | Required Options                    |
|------------|---------------|-------------------------------------|
| Position   | Single select | Add job positions (SDE, Frontend, etc.) |
| Platform   | Single select | LinkedIn, Indeed, Company Website   |
| Referral   | Single select | Yes, No                            |
| Status     | Single select | To-Do, In Progress, Done           |
| Date       | Date          | (auto-filled by CLI)               |

#### 1.5 Get Your Project ID

```bash
# Replace YOUR_USERNAME and PROJECT_NUMBER with your actual values
gh api graphql -f query='query{user(login:"YOUR_USERNAME"){projectV2(number:PROJECT_NUMBER){id}}}'
```

Copy the ID from the response (format: `PVT_kwXXXXXXXXXXXX`)

### Step 2: Install CLI Tool

```bash
# Clone the repository
git clone https://github.com/PeiChi-Hung/job-tracker-cli.git
cd job-tracker-cli

# Install dependencies
npm install

# Copy environment template
cp .env.example .env
```

### Step 3: Configuration

Edit the `.env` file with your information:

```env
USERNAME=your-github-username
REPO_NAME=your-repository-name
PROJECT_ID=your-project-id-from-step-1.5
```

### Step 4: Test Setup

```bash
# Test with a sample application
node bin/job-tracker.js add "Test Company" --position "SDE"
```

**Success output:**
```
🚀 Creating job application for Test Company...
✅ Job application added successfully!
```

Check your GitHub repository and project to verify everything works!

## 📖 Usage

### Quick Add Command

```bash
# Basic usage
job-track add "Google" --position "SDE"

# With additional details
job-track add "Microsoft" --position "Frontend Engineer" --platform "LinkedIn" --referral
```

### Available Options

| Option       | Description                      | Example                        |
| ------------ | -------------------------------- | ------------------------------ |
| `--position` | Job position                     | `"SDE"`, `"Frontend Engineer"` |
| `--platform` | Application platform             | `"LinkedIn"`, `"Indeed"`       |
| `--referral` | Mark as referral (sets to "Yes") | `--referral`                   |
| `--status`   | Application status               | `"In Progress"`, `"Done"`      |

## 🎛️ Features

### Dynamic Schema Fetching

- **No hardcoded configurations** - fetches field options directly from your GitHub Project
- **Auto-sync** - new positions/platforms added to your project appear automatically
- **Zero maintenance** - no code updates needed when project schema changes

### Interactive Prompts

- **Position selection** from live project data with search/filter capability
- **Custom position entry** for positions not in your predefined list
- **Multi-line job descriptions** with easy input handling
- **Validation** ensures data consistency

### Smart Defaults & Validation

- **Fallback handling** - uses sensible defaults when options aren't specified
- **Real-time validation** against your actual project schema
- **Helpful error messages** show available options when validation fails

## 🔧 Project Setup

### GitHub Project Fields

Your GitHub Project should have these custom fields:

| Field Name   | Type          | Purpose                                         |
| ------------ | ------------- | ----------------------------------------------- |
| **Position** | Single Select | Job role (e.g., SDE, Frontend Engineer)         |
| **Platform** | Single Select | Where you applied (LinkedIn, Indeed, etc.)      |
| **Referral** | Single Select | Yes/No referral tracking                        |
| **Status**   | Single Select | Application progress (To-Do, In Progress, Done) |
| **Date**     | Date          | Application submission date (auto-filled)       |

### Setting Up Your Project

1. **Create a new GitHub Project** in your repository
2. **Add the custom fields** listed above with appropriate options
3. **Get your Project ID** using the GitHub CLI:
   ```bash
   gh api graphql -f query='query{user(login:"YOUR_USERNAME"){projectV2(number:PROJECT_NUMBER){id}}}'
   ```
4. **Update your `.env`** file with the Project ID

## 🎨 Example Workflow

```bash
# Start tracking applications for a new company
job-track add "Stripe" --position "SDE"

# Output:
# 🚀 Creating job application for Stripe...
# ✅ Job application added successfully!
```

## 📋 Development

### Project Structure

```
job-tracker-cli/
├── bin/job-tracker.js        # Executable entry point
├── src/
│   ├── index.js             # CLI commands and interactive prompts
│   ├── github.js            # GitHub API integration
│   └── config.js            # Configuration and schema fetching
├── package.json             # Dependencies and CLI configuration
└── .env                     # Environment variables (not committed)
```

### Key Dependencies

- **commander** - CLI framework for commands and options
- **inquirer** - Interactive command line prompts
- **dotenv** - Environment variable management
- **GitHub CLI** - Authentication and API calls (external dependency)

### Local Development

```bash
# Run CLI locally during development
node bin/job-tracker.js add "Test Company" --position "SDE"

# Test GitHub CLI integration
gh auth status
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 💡 Tips & Best Practices

- **Keep your project organized** by regularly updating application statuses
- **Use meaningful position names** that match common job titles
- **Set up project views** to filter by status, platform, or date ranges
- **Regular cleanup** - archive or remove outdated applications
