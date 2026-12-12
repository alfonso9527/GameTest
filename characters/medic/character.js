// 角色資料與技能說明；戰鬥執行仍由現行引擎負責。
BDCharacters.register({
  "battleIndex": 4,
  "starter": true,
  "catalog": {
    "id": "medic",
    "rarity": "N",
    "name": "白鈴",
    "role": "醫療",
    "color": "#f18da4",
    "portrait": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4OCAxMDUiPjxyZWN0IHdpZHRoPSI4OCIgaGVpZ2h0PSIxMDUiIGZpbGw9IiMxODI0MzIiLz48cGF0aCBkPSJNMCA4OUw4OCA0MFYxMDVIMCIgZmlsbD0iI2U2OGZhNiIgb3BhY2l0eT0iLjIzIi8+PHBhdGggZD0iTTggMTA1UTkgNzUgMzEgNzJMNTcgNzJRNzkgNzUgODIgMTA1IiBmaWxsPSIjMjYzMzQ1IiBzdHJva2U9IiNlNjhmYTYiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMiA2NlY4Mkw0NCA5MCA1NiA4MlY2NiIgZmlsbD0iI2U4YmRhNSIvPjxwYXRoIGQ9Ik0xNyA0MlExMyAxMyA0NCAxMlE3NyAxMyA3MiA0OEw2NiA3NiAyMCA3NloiIGZpbGw9IiNjODkxYTIiIHN0cm9rZT0iIzIwMjYzMyIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTI0IDM5UTQ0IDIzIDY0IDM5VjU2UTYwIDc2IDQ0IDc4UTI4IDc2IDI0IDU2WiIgZmlsbD0iI2YyZDJiYiIvPjxwYXRoIGQ9Ik0yMCA0MlExNiAxNyA0NCAxN1E3MCAxNyA2OSA0NUw1MyAzMiA0NyA0NSAzOSAzMiAyNSA0NloiIGZpbGw9IiNjODkxYTIiIHN0cm9rZT0iIzMwMzQ0NCIgc3Ryb2tlLXdpZHRoPSIxLjQiLz48cGF0aCBkPSJNMzQgMTdINTRWMjlIMzRaIiBmaWxsPSIjZjNlOGU1Ii8+PHBhdGggZD0iTTQ0IDE5VjI3TTQwIDIzSDQ4IiBzdHJva2U9IiNlNjhmYTYiIHN0cm9rZS13aWR0aD0iMyIvPjxwYXRoIGQ9Ik0yOSA1MEwzOSA0OU00OSA0OUw1OSA1MCIgc3Ryb2tlPSIjMzUzMzQyIiBzdHJva2Utd2lkdGg9IjIiLz48ZWxsaXBzZSBjeD0iMzUiIGN5PSI1NCIgcng9IjMiIHJ5PSI0IiBmaWxsPSIjZTY4ZmE2Ii8+PGVsbGlwc2UgY3g9IjU0IiBjeT0iNTQiIHJ4PSIzIiByeT0iNCIgZmlsbD0iI2U2OGZhNiIvPjxwYXRoIGQ9Ik00MCA2NVE0NCA2NyA0OCA2NSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjYTE2ZTZhIi8+PHBhdGggZD0iTTI3IDc2TDQ0IDkwIDYxIDc2IDY5IDEwNUgxOVoiIGZpbGw9IiNlNjhmYTYiLz48cGF0aCBkPSJNNDQgOTBWMTA1TTI3IDc2TDE5IDEwNU02MSA3Nkw2OSAxMDUiIHN0cm9rZT0iIzI0MzI0NCIgc3Ryb2tlLXdpZHRoPSIzIi8+PC9zdmc+"
  },
  "stats": {
    "hp": 1350,
    "attack": 150,
    "attackInterval": 0.48,
    "moveSpeed": 235,
    "dodgeSpeed": 780
  },
  "battle": {
    "name": "醫療",
    "range": 180,
    "skill": "自我治療",
    "portrait": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4OCAxMDUiPjxyZWN0IHdpZHRoPSI4OCIgaGVpZ2h0PSIxMDUiIGZpbGw9IiMxODI0MzIiLz48cGF0aCBkPSJNMCA4OUw4OCA0MFYxMDVIMCIgZmlsbD0iI2U2OGZhNiIgb3BhY2l0eT0iLjIzIi8+PHBhdGggZD0iTTggMTA1UTkgNzUgMzEgNzJMNTcgNzJRNzkgNzUgODIgMTA1IiBmaWxsPSIjMjYzMzQ1IiBzdHJva2U9IiNlNjhmYTYiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMiA2NlY4Mkw0NCA5MCA1NiA4MlY2NiIgZmlsbD0iI2U4YmRhNSIvPjxwYXRoIGQ9Ik0xNyA0MlExMyAxMyA0NCAxMlE3NyAxMyA3MiA0OEw2NiA3NiAyMCA3NloiIGZpbGw9IiNjODkxYTIiIHN0cm9rZT0iIzIwMjYzMyIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTI0IDM5UTQ0IDIzIDY0IDM5VjU2UTYwIDc2IDQ0IDc4UTI4IDc2IDI0IDU2WiIgZmlsbD0iI2YyZDJiYiIvPjxwYXRoIGQ9Ik0yMCA0MlExNiAxNyA0NCAxN1E3MCAxNyA2OSA0NUw1MyAzMiA0NyA0NSAzOSAzMiAyNSA0NloiIGZpbGw9IiNjODkxYTIiIHN0cm9rZT0iIzMwMzQ0NCIgc3Ryb2tlLXdpZHRoPSIxLjQiLz48cGF0aCBkPSJNMzQgMTdINTRWMjlIMzRaIiBmaWxsPSIjZjNlOGU1Ii8+PHBhdGggZD0iTTQ0IDE5VjI3TTQwIDIzSDQ4IiBzdHJva2U9IiNlNjhmYTYiIHN0cm9rZS13aWR0aD0iMyIvPjxwYXRoIGQ9Ik0yOSA1MEwzOSA0OU00OSA0OUw1OSA1MCIgc3Ryb2tlPSIjMzUzMzQyIiBzdHJva2Utd2lkdGg9IjIiLz48ZWxsaXBzZSBjeD0iMzUiIGN5PSI1NCIgcng9IjMiIHJ5PSI0IiBmaWxsPSIjZTY4ZmE2Ii8+PGVsbGlwc2UgY3g9IjU0IiBjeT0iNTQiIHJ4PSIzIiByeT0iNCIgZmlsbD0iI2U2OGZhNiIvPjxwYXRoIGQ9Ik00MCA2NVE0NCA2NyA0OCA2NSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjYTE2ZTZhIi8+PHBhdGggZD0iTTI3IDc2TDQ0IDkwIDYxIDc2IDY5IDEwNUgxOVoiIGZpbGw9IiNlNjhmYTYiLz48cGF0aCBkPSJNNDQgOTBWMTA1TTI3IDc2TDE5IDEwNU02MSA3Nkw2OSAxMDUiIHN0cm9rZT0iIzI0MzI0NCIgc3Ryb2tlLXdpZHRoPSIzIi8+PC9zdmc+",
    "callSign": "白鈴",
    "hairColor": "#c891a2"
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
      "name": "自我治療",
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
