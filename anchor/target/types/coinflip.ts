/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/coinflip.json`.
 */
export type Coinflip = {
  "address": "JAVuBXeBZqXNtS73azhBDAoYaaAFfo4gWXoZe2e7Jf8H",
  "metadata": {
    "name": "coinflip",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Anchor"
  },
  "instructions": [
    {
      "name": "cancelFlip",
      "docs": [
        "Safety valve: if VRF stalls past the timeout, allow user to get a refund (minus tiny fee if desired)."
      ],
      "discriminator": [
        218,
        198,
        100,
        127,
        6,
        178,
        176,
        101
      ],
      "accounts": [
        {
          "name": "player",
          "writable": true,
          "signer": true,
          "relations": [
            "flipState"
          ]
        },
        {
          "name": "config",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "flipState",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  108,
                  105,
                  112
                ]
              },
              {
                "kind": "account",
                "path": "flip_state.player",
                "account": "flipState"
              },
              {
                "kind": "account",
                "path": "flip_state.randomness_account",
                "account": "flipState"
              }
            ]
          }
        },
        {
          "name": "escrow",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  101,
                  115,
                  99,
                  114,
                  111,
                  119
                ]
              },
              {
                "kind": "account",
                "path": "flipState"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "close",
      "discriminator": [
        98,
        165,
        201,
        177,
        108,
        65,
        206,
        96
      ],
      "accounts": [
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "coinflip",
          "writable": true
        }
      ],
      "args": []
    },
    {
      "name": "commitFlip",
      "docs": [
        "Player commits a flip: locks wager in an escrow PDA and stores the VRF account & seed slot."
      ],
      "discriminator": [
        240,
        0,
        0,
        82,
        9,
        204,
        182,
        176
      ],
      "accounts": [
        {
          "name": "player",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "treasury",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  116,
                  114,
                  101,
                  97,
                  115,
                  117,
                  114,
                  121
                ]
              }
            ]
          }
        },
        {
          "name": "flipState",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  108,
                  105,
                  112
                ]
              },
              {
                "kind": "account",
                "path": "player"
              },
              {
                "kind": "account",
                "path": "randomnessAccount"
              }
            ]
          }
        },
        {
          "name": "randomnessAccount"
        },
        {
          "name": "escrow",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  101,
                  115,
                  99,
                  114,
                  111,
                  119
                ]
              },
              {
                "kind": "account",
                "path": "flipState"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "randomnessAccount",
          "type": "pubkey"
        },
        {
          "name": "guessHeads",
          "type": "bool"
        },
        {
          "name": "wager",
          "type": "u64"
        },
        {
          "name": "seedSlot",
          "type": "u64"
        }
      ]
    },
    {
      "name": "decrement",
      "discriminator": [
        106,
        227,
        168,
        59,
        248,
        27,
        150,
        101
      ],
      "accounts": [
        {
          "name": "coinflip",
          "writable": true
        }
      ],
      "args": []
    },
    {
      "name": "increment",
      "discriminator": [
        11,
        18,
        104,
        9,
        104,
        174,
        59,
        33
      ],
      "accounts": [
        {
          "name": "coinflip",
          "writable": true
        }
      ],
      "args": []
    },
    {
      "name": "initialize",
      "discriminator": [
        175,
        175,
        109,
        31,
        13,
        152,
        155,
        237
      ],
      "accounts": [
        {
          "name": "admin",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "treasury",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  116,
                  114,
                  101,
                  97,
                  115,
                  117,
                  114,
                  121
                ]
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "feeBps",
          "type": "u16"
        },
        {
          "name": "maxBetBps",
          "type": "u16"
        },
        {
          "name": "settleTimeoutSlots",
          "type": "u64"
        }
      ]
    },
    {
      "name": "set",
      "discriminator": [
        198,
        51,
        53,
        241,
        116,
        29,
        126,
        194
      ],
      "accounts": [
        {
          "name": "coinflip",
          "writable": true
        }
      ],
      "args": [
        {
          "name": "value",
          "type": "u8"
        }
      ]
    },
    {
      "name": "settleFlip",
      "docs": [
        "Reveal must have been executed on the VRF account before this.",
        "We read randomness, decide the coin, and pay out."
      ],
      "discriminator": [
        230,
        135,
        237,
        220,
        121,
        217,
        71,
        131
      ],
      "accounts": [
        {
          "name": "player",
          "docs": [
            "Player does not have to sign; anyone can help settle"
          ],
          "writable": true,
          "relations": [
            "flipState"
          ]
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "treasury",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  116,
                  114,
                  101,
                  97,
                  115,
                  117,
                  114,
                  121
                ]
              }
            ]
          }
        },
        {
          "name": "flipState",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  108,
                  105,
                  112
                ]
              },
              {
                "kind": "account",
                "path": "flip_state.player",
                "account": "flipState"
              },
              {
                "kind": "account",
                "path": "flip_state.randomness_account",
                "account": "flipState"
              }
            ]
          }
        },
        {
          "name": "escrow",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  101,
                  115,
                  99,
                  114,
                  111,
                  119
                ]
              },
              {
                "kind": "account",
                "path": "flipState"
              }
            ]
          }
        },
        {
          "name": "vrfAccount",
          "docs": [
            "VRF account providing randomness/proof. Your program only *reads* it.",
            "Anchor passes it via `remaining_accounts[0]` or add a typed account wrapper for your VRF.",
            "For simplicity, we call it generically:"
          ]
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "coinflip",
      "discriminator": [
        103,
        186,
        35,
        118,
        85,
        108,
        141,
        212
      ]
    },
    {
      "name": "config",
      "discriminator": [
        155,
        12,
        170,
        224,
        30,
        250,
        204,
        130
      ]
    },
    {
      "name": "flipState",
      "discriminator": [
        11,
        57,
        5,
        231,
        74,
        64,
        76,
        119
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "badWager",
      "msg": "Invalid wager"
    },
    {
      "code": 6001,
      "name": "wagerTooLarge",
      "msg": "Wager exceeds bankroll cap"
    },
    {
      "code": 6002,
      "name": "alreadySettled",
      "msg": "Flip already settled"
    },
    {
      "code": 6003,
      "name": "tooEarlyToCancel",
      "msg": "Too early to cancel"
    }
  ],
  "types": [
    {
      "name": "coinflip",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "count",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "config",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "admin",
            "type": "pubkey"
          },
          {
            "name": "treasury",
            "type": "pubkey"
          },
          {
            "name": "feeBps",
            "type": "u16"
          },
          {
            "name": "maxBetBps",
            "type": "u16"
          },
          {
            "name": "settleTimeoutSlots",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "flipState",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "player",
            "type": "pubkey"
          },
          {
            "name": "randomnessAccount",
            "type": "pubkey"
          },
          {
            "name": "wager",
            "type": "u64"
          },
          {
            "name": "guessHeads",
            "type": "bool"
          },
          {
            "name": "seedSlot",
            "type": "u64"
          },
          {
            "name": "settled",
            "type": "bool"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ]
};
