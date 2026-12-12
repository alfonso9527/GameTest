// 角色資料與技能說明；戰鬥執行仍由現行引擎負責。
BDCharacters.register({
  "battleIndex": 3,
  "starter": true,
  "catalog": {
    "id": "caster",
    "rarity": "N",
    "name": "星紋",
    "role": "術師",
    "color": "#bd92f4",
    "portrait": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4OCAxMDUiPjxyZWN0IHdpZHRoPSI4OCIgaGVpZ2h0PSIxMDUiIGZpbGw9IiMxODI0MzIiLz48cGF0aCBkPSJNMCA4OUw4OCA0MFYxMDVIMCIgZmlsbD0iI2FkODlkZiIgb3BhY2l0eT0iLjIzIi8+PHBhdGggZD0iTTggMTA1UTkgNzUgMzEgNzJMNTcgNzJRNzkgNzUgODIgMTA1IiBmaWxsPSIjMjYzMzQ1IiBzdHJva2U9IiNhZDg5ZGYiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMiA2NlY4Mkw0NCA5MCA1NiA4MlY2NiIgZmlsbD0iI2U4YmRhNSIvPjxwYXRoIGQ9Ik0xNyA0MlExMyAxMyA0NCAxMlE3NyAxMyA3MiA0OEw2NiA3NiAyMCA3NloiIGZpbGw9IiM2NTUxOGUiIHN0cm9rZT0iIzIwMjYzMyIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTI0IDM5UTQ0IDIzIDY0IDM5VjU2UTYwIDc2IDQ0IDc4UTI4IDc2IDI0IDU2WiIgZmlsbD0iI2YyZDJiYiIvPjxwYXRoIGQ9Ik0yMCA0MlExNiAxNyA0NCAxN1E3MCAxNyA2OSA0NUw1MyAzMiA0NyA0NSAzOSAzMiAyNSA0NloiIGZpbGw9IiM2NTUxOGUiIHN0cm9rZT0iIzMwMzQ0NCIgc3Ryb2tlLXdpZHRoPSIxLjQiLz48cGF0aCBkPSJNMTQgMzBMNDMgNCA3NSAzMFoiIGZpbGw9IiMzNDI5NDQiIHN0cm9rZT0iI2FkODlkZiIgc3Ryb2tlLXdpZHRoPSIzIi8+PHBhdGggZD0iTTI5IDUwTDM5IDQ5TTQ5IDQ5TDU5IDUwIiBzdHJva2U9IiMzNTMzNDIiIHN0cm9rZS13aWR0aD0iMiIvPjxlbGxpcHNlIGN4PSIzNSIgY3k9IjU0IiByeD0iMyIgcnk9IjQiIGZpbGw9IiNhZDg5ZGYiLz48ZWxsaXBzZSBjeD0iNTQiIGN5PSI1NCIgcng9IjMiIHJ5PSI0IiBmaWxsPSIjYWQ4OWRmIi8+PHBhdGggZD0iTTQwIDY1UTQ0IDY3IDQ4IDY1IiBmaWxsPSJub25lIiBzdHJva2U9IiNhMTZlNmEiLz48cGF0aCBkPSJNMjcgNzZMNDQgOTAgNjEgNzYgNjkgMTA1SDE5WiIgZmlsbD0iI2FkODlkZiIvPjxwYXRoIGQ9Ik00NCA5MFYxMDVNMjcgNzZMMTkgMTA1TTYxIDc2TDY5IDEwNSIgc3Ryb2tlPSIjMjQzMjQ0IiBzdHJva2Utd2lkdGg9IjMiLz48L3N2Zz4="
  },
  "stats": {
    "hp": 1100,
    "attack": 230,
    "attackInterval": 0.65,
    "moveSpeed": 235,
    "dodgeSpeed": 780
  },
  "battle": {
    "name": "術師",
    "range": 220,
    "skill": "能量爆發",
    "portrait": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4OCAxMDUiPjxyZWN0IHdpZHRoPSI4OCIgaGVpZ2h0PSIxMDUiIGZpbGw9IiMxODI0MzIiLz48cGF0aCBkPSJNMCA4OUw4OCA0MFYxMDVIMCIgZmlsbD0iI2FkODlkZiIgb3BhY2l0eT0iLjIzIi8+PHBhdGggZD0iTTggMTA1UTkgNzUgMzEgNzJMNTcgNzJRNzkgNzUgODIgMTA1IiBmaWxsPSIjMjYzMzQ1IiBzdHJva2U9IiNhZDg5ZGYiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMiA2NlY4Mkw0NCA5MCA1NiA4MlY2NiIgZmlsbD0iI2U4YmRhNSIvPjxwYXRoIGQ9Ik0xNyA0MlExMyAxMyA0NCAxMlE3NyAxMyA3MiA0OEw2NiA3NiAyMCA3NloiIGZpbGw9IiM2NTUxOGUiIHN0cm9rZT0iIzIwMjYzMyIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTI0IDM5UTQ0IDIzIDY0IDM5VjU2UTYwIDc2IDQ0IDc4UTI4IDc2IDI0IDU2WiIgZmlsbD0iI2YyZDJiYiIvPjxwYXRoIGQ9Ik0yMCA0MlExNiAxNyA0NCAxN1E3MCAxNyA2OSA0NUw1MyAzMiA0NyA0NSAzOSAzMiAyNSA0NloiIGZpbGw9IiM2NTUxOGUiIHN0cm9rZT0iIzMwMzQ0NCIgc3Ryb2tlLXdpZHRoPSIxLjQiLz48cGF0aCBkPSJNMTQgMzBMNDMgNCA3NSAzMFoiIGZpbGw9IiMzNDI5NDQiIHN0cm9rZT0iI2FkODlkZiIgc3Ryb2tlLXdpZHRoPSIzIi8+PHBhdGggZD0iTTI5IDUwTDM5IDQ5TTQ5IDQ5TDU5IDUwIiBzdHJva2U9IiMzNTMzNDIiIHN0cm9rZS13aWR0aD0iMiIvPjxlbGxpcHNlIGN4PSIzNSIgY3k9IjU0IiByeD0iMyIgcnk9IjQiIGZpbGw9IiNhZDg5ZGYiLz48ZWxsaXBzZSBjeD0iNTQiIGN5PSI1NCIgcng9IjMiIHJ5PSI0IiBmaWxsPSIjYWQ4OWRmIi8+PHBhdGggZD0iTTQwIDY1UTQ0IDY3IDQ4IDY1IiBmaWxsPSJub25lIiBzdHJva2U9IiNhMTZlNmEiLz48cGF0aCBkPSJNMjcgNzZMNDQgOTAgNjEgNzYgNjkgMTA1SDE5WiIgZmlsbD0iI2FkODlkZiIvPjxwYXRoIGQ9Ik00NCA5MFYxMDVNMjcgNzZMMTkgMTA1TTYxIDc2TDY5IDEwNSIgc3Ryb2tlPSIjMjQzMjQ0IiBzdHJva2Utd2lkdGg9IjMiLz48L3N2Zz4=",
    "callSign": "星紋",
    "hairColor": "#65518e"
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
      "name": "能量爆發",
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
