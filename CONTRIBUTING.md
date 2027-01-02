# Working on the website template

How to go from a new computer to a merged change. The commands are for PowerShell on Windows.

## Set up a computer (once)

| What           | Why                                             | How, on Windows                                                                                 |
| -------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Git            | Gets and saves the code                         | `winget install Git.Git`                                                                        |
| GitHub CLI     | Signs you in to GitHub                          | `winget install GitHub.cli`, then `gh auth login`                                               |
| fnm            | Installs the Node version each project asks for | `winget install Schniz.fnm`                                                                     |
| Docker Desktop | Runs a database on your computer                | [Download it](https://www.docker.com/products/docker-desktop/), install it and open it          |
| Supabase CLI   | Starts that database                            | [Install it with Scoop](https://supabase.com/docs/guides/local-development/cli/getting-started) |

Close PowerShell and open it again after installing. Don't download Node itself: the newest version leaves out the tool that sets up pnpm.

Then run these two lines in every new PowerShell window. They end when you close it. Without the first one, Windows can refuse to run npm and pnpm.

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned -Force
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
```

On a Mac or Linux, install the same tools with your package manager and run `eval "$(fnm env --use-on-cd)"` instead. Where a command here says `Copy-Item`, use `cp`.

Next: [Start here](README.md#start-here) in the README.

## Make a change

1. Start from the newest `main`, on a branch of your own:

   ```powershell
   git switch main
   git pull
   git switch -c fix/short-name
   ```

   Use `feature/`, `fix/`, `docs/` or `chore/` at the front.

2. Make small commits that say what changed and why.
   Each commit checks the files in it, and refuses a message that credits an AI tool.
3. Run the checks:

   ```powershell
   pnpm check
   ```

4. Push and open a pull request into `main`:

   ```powershell
   git push -u origin HEAD
   gh pr create --web
   ```

5. Fill in the template, with pictures if something on a screen changed. Wait for the checks and for a review, then use **Squash and merge** and delete the branch.

## What a merge into `main` publishes

| What you changed          | What happens                                                       |
| ------------------------- | ------------------------------------------------------------------ |
| Anything here             | Nothing goes live: this is a template. New projects start from it. |
| In a project made from it | Vercel publishes every merge to the live site                      |

## Change the database

The steps are under Database in the README. Every table has row-level security and a test for it.

In a project made from this template, `supabase db push` changes the project the folder is linked to. Link only the development one.

## Never

- Push to `main`, or merge without a review.
- Put a key, a password or somebody's details into a commit, a pull request, a chat or an email. If it happens, say so at once, so the key can be replaced.
- Add lines about AI tools to a commit or a pull request.

## Stuck?

Open an issue with the command you ran and what it answered. Leave out anything from a file whose name starts with `.env`.
