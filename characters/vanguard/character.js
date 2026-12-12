// 角色資料與技能說明；戰鬥執行仍由現行引擎負責。
BDCharacters.register({
  "battleIndex": 0,
  "starter": true,
  "catalog": {
    "id": "vanguard",
    "rarity": "N",
    "name": "曙光",
    "role": "先鋒",
    "color": "#e5b66c",
    "portrait": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4OCAxMDUiPjxyZWN0IHdpZHRoPSI4OCIgaGVpZ2h0PSIxMDUiIGZpbGw9IiMxODI0MzIiLz48cGF0aCBkPSJNMCA4OUw4OCA0MFYxMDVIMCIgZmlsbD0iI2Q2YTY1ZiIgb3BhY2l0eT0iLjIzIi8+PHBhdGggZD0iTTggMTA1UTkgNzUgMzEgNzJMNTcgNzJRNzkgNzUgODIgMTA1IiBmaWxsPSIjMjYzMzQ1IiBzdHJva2U9IiNkNmE2NWYiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMiA2NlY4Mkw0NCA5MCA1NiA4MlY2NiIgZmlsbD0iI2U4YmRhNSIvPjxwYXRoIGQ9Ik0xNyA0MlExMyAxMyA0NCAxMlE3NyAxMyA3MiA0OEw2NiA3NiAyMCA3NloiIGZpbGw9IiNkOWM0YTQiIHN0cm9rZT0iIzIwMjYzMyIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTI0IDM5UTQ0IDIzIDY0IDM5VjU2UTYwIDc2IDQ0IDc4UTI4IDc2IDI0IDU2WiIgZmlsbD0iI2YyZDJiYiIvPjxwYXRoIGQ9Ik0yMCA0MlExNiAxNyA0NCAxN1E3MCAxNyA2OSA0NUw1MyAzMiA0NyA0NSAzOSAzMiAyNSA0NloiIGZpbGw9IiNkOWM0YTQiIHN0cm9rZT0iIzMwMzQ0NCIgc3Ryb2tlLXdpZHRoPSIxLjQiLz48cGF0aCBkPSJNMTcgMjdMMjMgMTIgMjggMzAiIGZpbGw9IiNkOWM0YTQiLz48cGF0aCBkPSJNMjkgNTBMMzkgNDlNNDkgNDlMNTkgNTAiIHN0cm9rZT0iIzM1MzM0MiIgc3Ryb2tlLXdpZHRoPSIyIi8+PGVsbGlwc2UgY3g9IjM1IiBjeT0iNTQiIHJ4PSIzIiByeT0iNCIgZmlsbD0iI2Q2YTY1ZiIvPjxlbGxpcHNlIGN4PSI1NCIgY3k9IjU0IiByeD0iMyIgcnk9IjQiIGZpbGw9IiNkNmE2NWYiLz48cGF0aCBkPSJNNDAgNjVRNDQgNjcgNDggNjUiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ExNmU2YSIvPjxwYXRoIGQ9Ik0yNyA3Nkw0NCA5MCA2MSA3NiA2OSAxMDVIMTlaIiBmaWxsPSIjZDZhNjVmIi8+PHBhdGggZD0iTTQ0IDkwVjEwNU0yNyA3NkwxOSAxMDVNNjEgNzZMNjkgMTA1IiBzdHJva2U9IiMyNDMyNDQiIHN0cm9rZS13aWR0aD0iMyIvPjwvc3ZnPg=="
  },
  "stats": {
    "hp": 1250,
    "attack": 180,
    "attackInterval": 0.42,
    "moveSpeed": 235,
    "dodgeSpeed": 780
  },
  "battle": {
    "name": "先鋒",
    "range": 95,
    "skill": "旋風斬",
    "portrait": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4OCAxMDUiPjxyZWN0IHdpZHRoPSI4OCIgaGVpZ2h0PSIxMDUiIGZpbGw9IiMxODI0MzIiLz48cGF0aCBkPSJNMCA4OUw4OCA0MFYxMDVIMCIgZmlsbD0iI2Q2YTY1ZiIgb3BhY2l0eT0iLjIzIi8+PHBhdGggZD0iTTggMTA1UTkgNzUgMzEgNzJMNTcgNzJRNzkgNzUgODIgMTA1IiBmaWxsPSIjMjYzMzQ1IiBzdHJva2U9IiNkNmE2NWYiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMiA2NlY4Mkw0NCA5MCA1NiA4MlY2NiIgZmlsbD0iI2U4YmRhNSIvPjxwYXRoIGQ9Ik0xNyA0MlExMyAxMyA0NCAxMlE3NyAxMyA3MiA0OEw2NiA3NiAyMCA3NloiIGZpbGw9IiNkOWM0YTQiIHN0cm9rZT0iIzIwMjYzMyIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTI0IDM5UTQ0IDIzIDY0IDM5VjU2UTYwIDc2IDQ0IDc4UTI4IDc2IDI0IDU2WiIgZmlsbD0iI2YyZDJiYiIvPjxwYXRoIGQ9Ik0yMCA0MlExNiAxNyA0NCAxN1E3MCAxNyA2OSA0NUw1MyAzMiA0NyA0NSAzOSAzMiAyNSA0NloiIGZpbGw9IiNkOWM0YTQiIHN0cm9rZT0iIzMwMzQ0NCIgc3Ryb2tlLXdpZHRoPSIxLjQiLz48cGF0aCBkPSJNMTcgMjdMMjMgMTIgMjggMzAiIGZpbGw9IiNkOWM0YTQiLz48cGF0aCBkPSJNMjkgNTBMMzkgNDlNNDkgNDlMNTkgNTAiIHN0cm9rZT0iIzM1MzM0MiIgc3Ryb2tlLXdpZHRoPSIyIi8+PGVsbGlwc2UgY3g9IjM1IiBjeT0iNTQiIHJ4PSIzIiByeT0iNCIgZmlsbD0iI2Q2YTY1ZiIvPjxlbGxpcHNlIGN4PSI1NCIgY3k9IjU0IiByeD0iMyIgcnk9IjQiIGZpbGw9IiNkNmE2NWYiLz48cGF0aCBkPSJNNDAgNjVRNDQgNjcgNDggNjUiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ExNmU2YSIvPjxwYXRoIGQ9Ik0yNyA3Nkw0NCA5MCA2MSA3NiA2OSAxMDVIMTlaIiBmaWxsPSIjZDZhNjVmIi8+PHBhdGggZD0iTTQ0IDkwVjEwNU0yNyA3NkwxOSAxMDVNNjEgNzZMNjkgMTA1IiBzdHJva2U9IiMyNDMyNDQiIHN0cm9rZS13aWR0aD0iMyIvPjwvc3ZnPg==",
    "callSign": "曙光",
    "hairColor": "#d9c4a4"
  },
  "skills": [
    {
      "key": "J",
      "kind": "normal",
      "name": "普通攻擊",
      "description": "目前測試戰鬥中的普通攻擊。正式技能說明待設定。",
      "icon": "normal",
      "params": [],
      "requiredTier": 0
    },
    {
      "key": "K",
      "kind": "active",
      "name": "旋風斬",
      "description": "目前測試技能，正式技能設定待確認。",
      "icon": "active",
      "params": [],
      "requiredTier": 0
    },
    {
      "key": "L",
      "kind": "ultimate",
      "name": "限定技（待定）",
      "description": "",
      "icon": "special",
      "params": [],
      "requiredTier": 0
    },
    {
      "key": "P1",
      "kind": "passive",
      "name": "被動技能一（待定）",
      "description": "",
      "icon": "passive",
      "params": [],
      "requiredTier": 1
    },
    {
      "key": "P2",
      "kind": "passive",
      "name": "被動技能二（待定）",
      "description": "",
      "icon": "passive",
      "params": [],
      "requiredTier": 2
    },
    {
      "key": "P3",
      "kind": "passive",
      "name": "被動技能三（待定）",
      "description": "",
      "icon": "passive",
      "params": [],
      "requiredTier": 3
    },
    {
      "key": "P4",
      "kind": "passive",
      "name": "被動技能四（待定）",
      "description": "",
      "icon": "passive",
      "params": [],
      "requiredTier": 4
    }
  ],
  "additional": [],
  "switchSkill": null
});
