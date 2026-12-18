# /lead-finder: a free Claude skill that finds you customers on social media

Type `/lead-finder` and paste in your website. Claude works out what you sell and who buys it, then scrolls **Instagram, TikTok, Facebook and YouTube** in your own browser to find real people who've posted that they need something like it. For each person you get their biggest problem, what they wish they had and what's stopping them from buying, **in their own words, with a link to the post**, and a personal message written from the exact words they posted.

**It never sends anything.** You get a clean list (a page with "Open their post" and "Copy message" buttons, plus a spreadsheet), and you hit send yourself. No extra accounts, no API keys, nothing to pay for.

## Install

In the Claude desktop app, click **Code**, then paste this and press Enter:

```
Install the lead-finder skill from https://github.com/maverickmaltin/lead-finder
```

(Pasting just the link and saying "install this" works too.)

### For Claude: how to install

Run this one command (Mac, Linux, or Windows, where Claude Code's terminal is Git Bash). First note whether `~/.claude/skills` already exists.

```bash
mkdir -p ~/.claude/skills && cd ~/.claude/skills && curl -fsSL https://github.com/maverickmaltin/lead-finder/archive/refs/heads/main.tar.gz | tar -xz && rm -rf lead-finder && mv lead-finder-main lead-finder && ls lead-finder/SKILL.md
```

(`git clone https://github.com/maverickmaltin/lead-finder ~/.claude/skills/lead-finder` gives the same result if git is installed.) The folder must end up as `~/.claude/skills/lead-finder/SKILL.md`. Then tell them in one line: *Installed. Now type /lead-finder and paste in your website.* If `~/.claude/skills` didn't exist before this install, add: *Type /reload-skills first (or open a new Code chat) so I can see it.*

## Use it

Type `/lead-finder yourwebsite.com`. Claude reads your site, scrolls the four platforms, writes a message for every person it finds, and opens your list. It takes a few minutes.

## What you need

- **Claude's Code tab** in the Claude desktop app (included with Claude Pro and up). The regular Claude chat doesn't have `/lead-finder` as a command.
- **A browser Claude can use:** the [Claude in Chrome](https://support.claude.com/en/articles/12012173) extension (free with paid Claude plans; recommended, since you're probably already logged in to Instagram and Facebook there), or the browser built into the Claude desktop app. Instagram and Facebook search need you to be logged in to them in that browser; TikTok and YouTube work either way.
- **Python 3** to build the list page, which most Macs already have. If yours doesn't, a box from Apple pops up offering to install it for free: click Install. (Without it, Claude writes the list as a simple table instead.)

## Good to know

- **Read only.** Claude scrolls and reads like you would, at a normal pace. It never likes, follows, comments or sends anything, and never types your password.
- **Public posts only.** It skips private groups.
- **Real quotes only.** Before the list is made, every quote is checked word for word against what the person actually wrote.
- **Send like a person.** Reply where people posted when you can, change the message if you like, and in groups check the rules about promotion first. Cold messages sent in bulk can break spam laws and get accounts banned, which is why this skill never sends for you.
- **Reddit isn't included:** Reddit blocks Claude's tools.
- Each search is saved in a `lead-finder` folder where you ran it.

## Files

- `SKILL.md`: what Claude follows.
- `references/browsing.md`: how Claude searches and reads each platform.
- `references/messages.md`: how the messages are written.
- `scripts/build_list.py`: checks the quotes and builds `lead-list.html` and `lead-list.csv`.

MIT license. Made by Maverick Maltin ([@mavgpt](https://www.instagram.com/mavgpt/)). Not affiliated with Meta, TikTok or YouTube, or with other skills that share the name.
