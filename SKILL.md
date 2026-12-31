---
name: omniroute-launcher
description: Set up and open Claude Code through OmniRoute, the local AI gateway that routes requests to the user's own AI providers. Use whenever the user says "activate OmniRoute", "turn on OmniRoute", "start OmniRoute", "use OmniRoute with Claude", "claude-omni", "route Claude through my other models", asks whether OmniRoute is on, wants it on every time they open Claude, wants to add a provider or switch models in it, or hits an OmniRoute error such as NoProviders. Also use to turn it off or remove it.
---

# OmniRoute Launcher

Gives the user one command, `claude-omni`, that opens Claude Code through OmniRoute. It starts OmniRoute if needed, private to this computer, and stops it shortly after Claude Code closes. The normal `claude` command is left alone, so there is always a way back.

## What to know first

**A running session cannot be switched.** Claude Code reads its connection settings once, when it opens. So this skill prepares everything, then the user closes the session and opens a new one with `claude-omni`. Say this plainly. Do not say OmniRoute is active in the current session unless the check reports `routed_now: true`.

**This needs a shell on the user's own computer**, normally Claude Code. In Claude chat on the web, phone or desktop, or in any cloud workspace, a skill cannot change which model answers, and installing here would not reach the user's computer. If that is where you are, do not run the steps. Explain it in two sentences and tell them to use this skill in Claude Code.

**Requests go to the providers the user connects.** That can cost money and sends prompts and code to those companies. Mention it once during first setup, and advise keeping client and private data off free providers.

## Step 1: Check

Run from this skill's folder:

```
node scripts/omni.mjs check
```

It changes nothing and prints JSON. Follow `next`:

| `next` | Do this |
|---|---|
| `update_node` | OmniRoute needs Node 22.22.2+ (22.x) or 24 to 26. Tell the user their version and ask before updating it, since other projects may depend on it. |
| `install_omniroute` | Step 2 |
| `install_claude_code` | Claude Code is not on the PATH. Point the user to its official install page. |
| `add_provider` | Step 3 |
| `install_shortcut` | Step 4 |
| `ready` | Step 5 |

If `node` itself is missing, the user needs Node first. Repeat the check after each step.

## Step 2: Install OmniRoute

Ask first. It is a large download, over 1,000 packages. Then run:

```
npm install -g omniroute
```

Peer dependency warnings are normal. If npm reports a permission error, do not switch to sudo; help the user set a user-level npm folder.

## Step 3: Connect a provider

The user does this in their own separate terminal, because it asks for a secret key:

```
omniroute setup
```

Never ask for a provider key in the conversation, and never run a command that contains one. It would stay in the transcript. If the user pastes one, tell them to replace it with the provider.

Afterwards run `omniroute stop`. A gateway that was already running does not see the new provider until it restarts, and reports NoProviders. Check first that no other `claude-omni` window is open, because stopping cuts it off.

## Step 4: Add the shortcut

Ask, then run:

```
node scripts/omni.mjs install-shortcut
```

This writes one small file to `~/.local/bin` and prints its path. If `on_path` is false, show the user the `path_help` line to run themselves, then have them open a new terminal.

## Step 5: Open it

Tell the user to close this session, open a new terminal in their project folder, and run:

```
claude-omni
```

The first time, it shows a list of models to pick from. Everything after the command goes to Claude Code, so `claude-omni --resume` picks up an earlier conversation.

Checkpoint: the terminal prints an `omniroute:` line before Claude Code opens, and a usage and cost line when it closes.

## Changing things

| Request | Command |
|---|---|
| Change the usual model | `omniroute launch claude --pick --set-default` (user's own terminal; it also opens Claude Code) |
| Switch model for one session | `/model`, then press `s`. Pressing Enter saves it as the default for normal `claude` too. |
| Go back to normal | Run `claude` instead of `claude-omni` |
| Remove the shortcut | `node scripts/omni.mjs remove-shortcut` |
| Uninstall | `npm uninstall -g omniroute` (ask first) |

## Problems

Run `omniroute launch claude --doctor`. It names the check that failed.

- **NoProviders or "no model fits":** no provider is connected, or OmniRoute was running when one was added. Do Step 3, including `omniroute stop`.
- **AuthFailed:** the user set a dashboard password or requires a key. They create an API key in the dashboard and set it as `OMNIROUTE_API_KEY` in their own terminal.
- **PortInUse:** another program is using port 20128. Find out what it is before stopping anything.
- **GatewayStartTimeout:** the first start can be slow. Run `omniroute launch claude --start-timeout 120000`.

Do not run plain `omniroute` or `omniroute serve` to start it. Those listen to the whole network with no key by default, so other devices could spend the user's provider credit. `claude-omni` keeps it on this computer only. If the user needs the dashboard, set `OMNIROUTE_SERVER_HOST=127.0.0.1` first, then run `omniroute`.
