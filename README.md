# OmniRoute Launcher

A Claude Code skill that opens Claude Code through [OmniRoute](https://github.com/cheaper-inference/omniroute), a local AI gateway that routes requests to your own AI providers.

It adds one command, `claude-omni`. That command starts OmniRoute if needed, keeps it private to your computer, and stops it shortly after Claude Code closes. Your normal `claude` command is not changed.

This is an unofficial helper. It is not affiliated with OmniRoute or Anthropic.

## Requirements

- Claude Code
- Node 22.22.2 or newer in the 22.x line, or Node 24 to 26
- An account or API key with at least one AI provider

The skill offers to install OmniRoute if you do not have it.

## Install

**Windows (PowerShell)**

```powershell
git clone https://github.com/Banchion007/omniroute-launcher-claude-skill "$env:USERPROFILE\.claude\skills\omniroute-launcher"
```

**Mac or Linux**

```bash
git clone https://github.com/Banchion007/omniroute-launcher-claude-skill ~/.claude/skills/omniroute-launcher
```

## Use

1. Open a new Claude Code session and type `activate OmniRoute`. It checks your setup and walks you through what is missing.
2. When it asks for a provider, run `omniroute setup` in a separate terminal and enter your key there. Then run `omniroute stop`. Never paste a key into a Claude chat.
3. From then on, open Claude Code with `claude-omni`.

Everything after the command goes to Claude Code, for example `claude-omni --resume`.

## Good to know

- It works in Claude Code only. It cannot change the model in the Claude chat app, or switch a session that is already open.
- The provider you connect bills you for usage and receives your prompts and code. Keep private data off free providers.
- To change models for one session, use `/model` and press `s`. Pressing Enter also changes the default for normal `claude`.
- **Mac is untested.** The script includes Mac support, but nobody has confirmed it on a Mac yet. Linux is tested with a mock provider. Windows is not confirmed yet either.

## Remove

Ask Claude Code to "remove the OmniRoute shortcut", then delete the `omniroute-launcher` folder from your skills folder.
