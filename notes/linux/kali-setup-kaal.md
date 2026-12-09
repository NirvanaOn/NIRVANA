---
title: Kali Linux Setup Guide (kaal)
date: 2026-12-09
readTime: 6 min
tags: [kali, linux, i3, alacritty, zsh, rice]
summary: My personal Kali setup with i3, Alacritty, zsh and a purple theme, in the order it is applied.
---

# Kali Linux Setup Guide (kaal)

My personal Kali setup with i3, Alacritty, zsh and a purple theme, in the order it is applied.

## 1. Update the system

```bash
sudo apt update && sudo apt upgrade
```

## 2. Create the new user

```bash
sudo useradd kaal
sudo usermod -aG sudo kaal
```

## 3. Change the hostname

```
sudo hostnamectl set-hostname kaal
```

Then edit the hosts file:

```
sudo nano /etc/hosts
```

Change the entry of `kali` to `kaal` at `127.0.1.1`:

```
127.0.1.1    kaal
```

## 4. Set the timezone

```bash
sudo timedatectl set-timezone Asia/Kolkata
```

## 5. Install the base setup

Log in as the new user first, then run:

```bash
git clone https://github.com/xct/kali-clean.git
cd kali-clean
sudo ./install.sh
```

## 6. i3 keybinding changes

Edit ~/.config/i3/config and change these two lines to remove the conflict, then reload i3 with $mod+Shift+R:

```
bindsym $mod+shift+q kill      ->  bindsym $mod+w kill
bindsym $mod+w layout tabbed   ->  bindsym $mod+t layout tabbed
```

## 7. Alacritty config

File: ~/.config/alacritty/alacritty.yml — Transparent, soft purple theme, minimal padding, no title bar. Transparency needs picom running.

```yaml
# Alacritty config: transparent, soft purple, minimal padding, no title bar
# Place at: ~/.config/alacritty/alacritty.yml

window:
  # Size in columns/lines (0 = ignore, let i3 decide)
  dimensions:
    columns: 0
    lines: 0

  # Smaller padding = thinner "border" inside the terminal
  padding:
    x: 6
    y: 6

  dynamic_padding: true

  # No title bar / borders drawn by Alacritty
  decorations: none

  # Transparency: 1.0 = solid, 0.0 = invisible. Needs picom running.
  opacity: 0.88

scrolling:
  history: 10000
  multiplier: 3
  faux_multiplier: 3
  auto_scroll: false

tabspaces: 8

font:
  normal:
    family: Iosevka Nerd Font
    style: Regular
  bold:
    family: Iosevka Nerd Font
  italic:
    family: Iosevka Nerd Font
  size: 11.0
  offset:
    x: 1
    y: 0
  glyph_offset:
    x: 0
    y: 0
  use_thin_strokes: true

draw_bold_text_with_bright_colors: true

# Soft lavender theme on a dark purple background
colors:
  primary:
    background: '0x1e1b2e'
    foreground: '0xd8c8f5'

  cursor:
    text: '0x1e1b2e'
    cursor: '0xcba6f7'

  normal:
    black:   '0x2a2640'
    red:     '0xf38ba8'
    green:   '0xa6e3a1'
    yellow:  '0xf9e2af'
    blue:    '0x89b4fa'
    magenta: '0xcba6f7'
    cyan:    '0x94e2d5'
    white:   '0xd8c8f5'

  bright:
    black:   '0x6c6486'
    red:     '0xf38ba8'
    green:   '0xa6e3a1'
    yellow:  '0xf9e2af'
    blue:    '0x89b4fa'
    magenta: '0xe0b8ff'
    cyan:    '0x94e2d5'
    white:   '0xf5eeff'

  indexed_colors: []

bell:
  animation: EaseOutExpo
  duration: 0
  color: '0xffffff'

mouse_bindings:
  - { mouse: Middle, action: PasteSelection }

mouse:
  double_click: { threshold: 300 }
  triple_click: { threshold: 300 }
  hide_when_typing: false
  hints:
    modifiers: None

selection:
  semantic_escape_chars: ",│`|:\"' ()[]{}<>"
  save_to_clipboard: false

dynamic_title: true

# Modern thin beam cursor
cursor:
  style: Beam
  unfocused_hollow: true

live_config_reload: true

alt_send_esc: true

key_bindings:
  # Default Linux bindings (copy/paste/font size)
  - { key: V,        mods: Control|Shift, action: Paste            }
  - { key: C,        mods: Control|Shift, action: Copy             }
  - { key: Insert,   mods: Shift,         action: PasteSelection   }
  - { key: Key0,     mods: Control,       action: ResetFontSize    }
  - { key: Equals,   mods: Control,       action: IncreaseFontSize }
  - { key: Minus,    mods: Control,       action: DecreaseFontSize }

  # Close the terminal with Ctrl+Shift+W (sends "exit" to the shell)
  - { key: W,        mods: Control|Shift, chars: "exit\n"          }

  - { key: Paste,                   action: Paste                            }
  - { key: Copy,                    action: Copy                             }
  - { key: L,        mods: Control, action: ClearLogNotice                   }
  - { key: L,        mods: Control, chars: "\x0c"                            }
  - { key: Home,                    chars: "\x1bOH",        mode: AppCursor  }
  - { key: Home,                    chars: "\x1b[H",        mode: ~AppCursor }
  - { key: End,                     chars: "\x1bOF",        mode: AppCursor  }
  - { key: End,                     chars: "\x1b[F",        mode: ~AppCursor }
  - { key: PageUp,   mods: Shift,   action: ScrollPageUp,   mode: ~Alt       }
  - { key: PageUp,   mods: Shift,   chars: "\x1b[5;2~",     mode: Alt        }
  - { key: PageUp,   mods: Control, chars: "\x1b[5;5~"                       }
  - { key: PageUp,                  chars: "\x1b[5~"                         }
  - { key: PageDown, mods: Shift,   action: ScrollPageDown, mode: ~Alt       }
  - { key: PageDown, mods: Shift,   chars: "\x1b[6;2~",     mode: Alt        }
  - { key: PageDown, mods: Control, chars: "\x1b[6;5~"                       }
  - { key: PageDown,                chars: "\x1b[6~"                         }
  - { key: Tab,      mods: Shift,   chars: "\x1b[Z"                          }
  - { key: Back,                    chars: "\x7f"                            }
  - { key: Back,     mods: Alt,     chars: "\x1b\x7f"                        }
  - { key: Insert,                  chars: "\x1b[2~"                         }
  - { key: Delete,                  chars: "\x1b[3~"                         }
  - { key: Left,     mods: Shift,   chars: "\x1b[1;2D"                       }
  - { key: Left,     mods: Control, chars: "\x1b[1;5D"                       }
  - { key: Left,     mods: Alt,     chars: "\x1b[1;3D"                       }
  - { key: Left,                    chars: "\x1b[D",        mode: ~AppCursor }
  - { key: Left,                    chars: "\x1bOD",        mode: AppCursor  }
  - { key: Right,    mods: Shift,   chars: "\x1b[1;2C"                       }
  - { key: Right,    mods: Control, chars: "\x1b[1;5C"                       }
  - { key: Right,    mods: Alt,     chars: "\x1b[1;3C"                       }
  - { key: Right,                   chars: "\x1b[C",        mode: ~AppCursor }
  - { key: Right,                   chars: "\x1bOC",        mode: AppCursor  }
  - { key: Up,       mods: Shift,   chars: "\x1b[1;2A"                       }
  - { key: Up,       mods: Control, chars: "\x1b[1;5A"                       }
  - { key: Up,       mods: Alt,     chars: "\x1b[1;3A"                       }
  - { key: Up,                      chars: "\x1b[A",        mode: ~AppCursor }
  - { key: Up,                      chars: "\x1bOA",        mode: AppCursor  }
  - { key: Down,     mods: Shift,   chars: "\x1b[1;2B"                       }
  - { key: Down,     mods: Control, chars: "\x1b[1;5B"                       }
  - { key: Down,     mods: Alt,     chars: "\x1b[1;3B"                       }
  - { key: Down,                    chars: "\x1b[B",        mode: ~AppCursor }
  - { key: Down,                    chars: "\x1bOB",        mode: AppCursor  }
  - { key: F1,                      chars: "\x1bOP"                          }
  - { key: F2,                      chars: "\x1bOQ"                          }
  - { key: F3,                      chars: "\x1bOR"                          }
  - { key: F4,                      chars: "\x1bOS"                          }
  - { key: F5,                      chars: "\x1b[15~"                        }
  - { key: F6,                      chars: "\x1b[17~"                        }
  - { key: F7,                      chars: "\x1b[18~"                        }
  - { key: F8,                      chars: "\x1b[19~"                        }
  - { key: F9,                      chars: "\x1b[20~"                        }
  - { key: F10,                     chars: "\x1b[21~"                        }
  - { key: F11,                     chars: "\x1b[23~"                        }
  - { key: F12,                     chars: "\x1b[24~"                        }
  - { key: F1,       mods: Shift,   chars: "\x1b[1;2P"                       }
  - { key: F2,       mods: Shift,   chars: "\x1b[1;2Q"                       }
  - { key: F3,       mods: Shift,   chars: "\x1b[1;2R"                       }
  - { key: F4,       mods: Shift,   chars: "\x1b[1;2S"                       }
  - { key: F5,       mods: Shift,   chars: "\x1b[15;2~"                      }
  - { key: F6,       mods: Shift,   chars: "\x1b[17;2~"                      }
  - { key: F7,       mods: Shift,   chars: "\x1b[18;2~"                      }
  - { key: F8,       mods: Shift,   chars: "\x1b[19;2~"                      }
  - { key: F9,       mods: Shift,   chars: "\x1b[20;2~"                      }
  - { key: F10,      mods: Shift,   chars: "\x1b[21;2~"                      }
  - { key: F11,      mods: Shift,   chars: "\x1b[23;2~"                      }
  - { key: F12,      mods: Shift,   chars: "\x1b[24;2~"                      }
  - { key: F1,       mods: Control, chars: "\x1b[1;5P"                       }
  - { key: F2,       mods: Control, chars: "\x1b[1;5Q"                       }
  - { key: F3,       mods: Control, chars: "\x1b[1;5R"                       }
  - { key: F4,       mods: Control, chars: "\x1b[1;5S"                       }
  - { key: F5,       mods: Control, chars: "\x1b[15;5~"                      }
  - { key: F6,       mods: Control, chars: "\x1b[17;5~"                      }
  - { key: F7,       mods: Control, chars: "\x1b[18;5~"                      }
  - { key: F8,       mods: Control, chars: "\x1b[19;5~"                      }
  - { key: F9,       mods: Control, chars: "\x1b[20;5~"                      }
  - { key: F10,      mods: Control, chars: "\x1b[21;5~"                      }
  - { key: F11,      mods: Control, chars: "\x1b[23;5~"                      }
  - { key: F12,      mods: Control, chars: "\x1b[24;5~"                      }
  - { key: F1,       mods: Alt,     chars: "\x1b[1;6P"                       }
  - { key: F2,       mods: Alt,     chars: "\x1b[1;6Q"                       }
  - { key: F3,       mods: Alt,     chars: "\x1b[1;6R"                       }
  - { key: F4,       mods: Alt,     chars: "\x1b[1;6S"                       }
  - { key: F5,       mods: Alt,     chars: "\x1b[15;6~"                      }
  - { key: F6,       mods: Alt,     chars: "\x1b[17;6~"                      }
  - { key: F7,       mods: Alt,     chars: "\x1b[18;6~"                      }
  - { key: F8,       mods: Alt,     chars: "\x1b[19;6~"                      }
  - { key: F9,       mods: Alt,     chars: "\x1b[20;6~"                      }
  - { key: F10,      mods: Alt,     chars: "\x1b[21;6~"                      }
  - { key: F11,      mods: Alt,     chars: "\x1b[23;6~"                      }
  - { key: F12,      mods: Alt,     chars: "\x1b[24;6~"                      }
  - { key: F1,       mods: Super,   chars: "\x1b[1;3P"                       }
  - { key: F2,       mods: Super,   chars: "\x1b[1;3Q"                       }
  - { key: F3,       mods: Super,   chars: "\x1b[1;3R"                       }
  - { key: F4,       mods: Super,   chars: "\x1b[1;3S"                       }
  - { key: F5,       mods: Super,   chars: "\x1b[15;3~"                      }
  - { key: F6,       mods: Super,   chars: "\x1b[17;3~"                      }
  - { key: F7,       mods: Super,   chars: "\x1b[18;3~"                      }
  - { key: F8,       mods: Super,   chars: "\x1b[19;3~"                      }
  - { key: F9,       mods: Super,   chars: "\x1b[20;3~"                      }
  - { key: F10,      mods: Super,   chars: "\x1b[21;3~"                      }
  - { key: F11,      mods: Super,   chars: "\x1b[23;3~"                      }
  - { key: F12,      mods: Super,   chars: "\x1b[24;3~"                      }
  - { key: NumpadEnter,             chars: "\n"                              }
```

## 8. i3 window borders

In ~/.config/i3/config, replace any existing border and client.* lines with:

```
# Thin borders
default_border pixel 1
default_floating_border pixel 1
hide_edge_borders smart

# Purple border on the active window
# class                 border  backgr  text    indicator child_border
client.focused          #cba6f7 #1e1b2e #d8c8f5 #cba6f7   #cba6f7
client.focused_inactive #3a3550 #1e1b2e #8a82a6 #3a3550   #3a3550
client.unfocused        #2a2640 #1e1b2e #8a82a6 #2a2640   #2a2640
client.urgent           #f38ba8 #1e1b2e #d8c8f5 #f38ba8   #f38ba8
```

## 9. i3 status bar

In ~/.config/i3/config, keep a single bar { } block (font size 7.5 for compact, 10 for larger):

```
bar {
    status_command i3blocks -c ~/.config/i3/i3blocks.conf
        i3bar_command i3bar -t
        position top
        height 26
        font pango:RobotoMono Nerd Font Regular 10
        colors {
            statusline #EEEEEE
            background #1C1D2B88
            focused_workspace #282A3E88 #282A3E88 #FFFFFF
            statusline #E6FFF5
        }
}
```

## 10. i3blocks tweak

File: /home/kaal/.config/i3/i3blocks.conf — Add a space after the clock symbol.

## 11. Wallpaper

```bash
#!/bin/sh
feh --no-fehbg --bg-max /home/kaal/Wallpaper/ZORO.jpg
```

## 12. Zsh plugins and fzf

One command that installs fzf, the two plugins, enables them in ~/.zshrc, and reloads:

```bash
sudo apt update && sudo apt install -y fzf zsh-syntax-highlighting zsh-autosuggestions bat fd-find && git clone https://github.com/zsh-users/zsh-syntax-highlighting.git ${ZSH_CUSTOM:-~/.oh-my-zsh/custom}/plugins/zsh-syntax-highlighting 2>/dev/null; git clone https://github.com/zsh-users/zsh-autosuggestions ${ZSH_CUSTOM:-~/.oh-my-zsh/custom}/plugins/zsh-autosuggestions 2>/dev/null; sed -i 's/^plugins=(.*)/plugins=(git zsh-autosuggestions zsh-syntax-highlighting)/' ~/.zshrc && grep -q "key-bindings.zsh" ~/.zshrc || printf '\nsource /usr/share/doc/fzf/examples/key-bindings.zsh\nsource /usr/share/doc/fzf/examples/completion.zsh\nZSH_AUTOSUGGEST_HIGHLIGHT_STYLE="fg=#6c6486"\n' >> ~/.zshrc; source ~/.zshrc
```

Manual alternative (inside ~/.zshrc), then run source ~/.zshrc:

```bash
plugins=(git zsh-autosuggestions zsh-syntax-highlighting)
source ~/.zshrc
```
