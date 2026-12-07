window.REAL_ITEMS = {
  "BagItems": {
    "starter_bag": {
      "id": "starter_bag",
      "name": "探险者背包",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "\n▣▣▣\n▣▣▣\n▣▣▣",
      "image": "探险者背包",
      "effectDescription": "增加#{9}格槽位。\n槽位上的物品触发时：获得${3}层护甲。",
      "description": "巨能装。",
      "bagEffect": {
        "type": "armor_on_trigger",
        "value": 3
      }
    },
    "leather_bag": {
      "id": "leather_bag",
      "name": "布包",
      "type": "bag",
      "rarity": "common",
      "shapePattern": "\n▣▣\n▣▣\n    ",
      "image": "布包",
      "effectDescription": "增加#{4}格槽位。",
      "description": "凑活用吧。"
    },
    "lucky_bag": {
      "id": "lucky_bag",
      "name": "幸运之袋",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "幸运之袋",
      "effectDescription": "增加#{4}格槽位。\n背包上的物品触发时：获得${1}层随机正面状态。",
      "description": "好运来。",
      "bagEffect": {
        "type": "random_positive_on_trigger",
        "value": 1
      },
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "leather_bag",
        "lucky_coin"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.relicFull"
      }
    },
    "pocket_bag": {
      "id": "pocket_bag",
      "name": "便携口袋",
      "type": "bag",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "便携口袋",
      "effectDescription": "增加#{1}格槽位。",
      "description": "小小的也很可爱。"
    },
    "fanny_pack": {
      "id": "fanny_pack",
      "name": "腰包",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "▣▣",
      "image": "腰包",
      "effectDescription": "增加#{2}格槽位。\n触发球流经此背包边缘时速度${+20%}。",
      "description": "菜市场大妈一个你一个。",
      "bagEffect": {
        "type": "speed",
        "value": 0.2
      }
    },
    "banana_bag": {
      "id": "banana_bag",
      "name": "香蕉包",
      "type": "bag",
      "rarity": "epic",
      "shapePattern": "\n  ▣\n  ▣▣",
      "image": "香蕉包",
      "effectDescription": "增加#{3}格槽位。\n槽位上的#[武器]伤害${+10%}。",
      "description": "大香蕉，小背包。",
      "bagEffect": {
        "type": "damage_multiplier",
        "value": 10,
        "targetTypes": [
          "weapon"
        ]
      },
      "recipe": [
        "fanny_pack",
        "banana"
      ]
    },
    "quiver": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "quiver",
      "name": "箭袋",
      "type": "bag",
      "rarity": "epic",
      "shapePattern": "\n□▣\n▣▣\n▣□",
      "image": "箭袋",
      "effectDescription": "增加#{4}格槽位。\n槽位上的$[投掷物]暴击率${+20%}，暴击伤害${+50%}。",
      "description": "只能装两支箭的箭袋。",
      "bagEffect": {
        "type": "crit",
        "value": 20,
        "critDamageValue": 50,
        "targetTags": [
          "projectile"
        ]
      }
    },
    "travel_bag": {
      "id": "travel_bag",
      "name": "旅行袋",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "\n▣▣▣\n▣▣▣",
      "image": "旅行袋",
      "effectDescription": "增加#{6}格槽位。\n槽位上的物品触发时有${20%}概率不消耗耐力。",
      "description": "一次说走就走的旅行。",
      "bagEffect": {
        "type": "stamina_save",
        "value": 20
      }
    },
    "mage_bag": {
      "id": "mage_bag",
      "name": "法师挎包",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "\n▣▣▣\n▣▣",
      "image": "法师挎包",
      "effectDescription": "增加#{5}格槽位。\n槽位上的物品触发时：有${30%}概率不消耗![魔力]状态。",
      "description": "魔法师必备物之一。",
      "bagEffect": {
        "type": "preserve_status_chance",
        "value": 30,
        "targetStatus": "mana"
      },
      "tags": [
        "magic"
      ]
    },
    "gloam_reliquary": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "gloam_reliquary",
      "name": "晦光法匣",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "\n▣▣▣\n▣▣▣",
      "image": "晦光法匣",
      "effectDescription": "增加#{6}格槽位。\n槽位上的物品消耗![魔力]时：恢复等同于消耗值的生命值。",
      "description": "消耗越多恢复越快。",
      "bagEffect": {
        "type": "heal_on_mana_consume",
        "value": 1
      },
      "tags": [
        "magic"
      ]
    },
    "hidden_weapon_case": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "hidden_weapon_case",
      "name": "暗器匣",
      "type": "bag",
      "rarity": "epic",
      "shapePattern": "\n▣▣\n▣▣\n▣▣",
      "image": "暗器匣",
      "effectDescription": "增加#{6}格槽位。\n槽位上的$[暗器]暴击率${+30%}。",
      "description": "观赏价值 > 实用价值。",
      "bagEffect": {
        "type": "crit",
        "value": 30,
        "targetTags": [
          "hidden_weapon"
        ]
      }
    },
    "serpent_pack": {
      "id": "serpent_pack",
      "name": "蛇形包",
      "type": "bag",
      "rarity": "epic",
      "shapePattern": "\n▣▣\n▣□\n▣▣\n□▣\n▣▣",
      "image": "蛇形包",
      "effectDescription": "增加#{8}格槽位。\n触发球在此背包边缘转弯时：对随机敌人施加!{1}层![中毒]。",
      "description": "单向背包。",
      "bagEffect": {
        "type": "poison_on_turn",
        "value": 1
      }
    },
    "doll_display": {
      "id": "doll_display",
      "name": "娃娃展示柜",
      "type": "bag",
      "rarity": "epic",
      "shapePattern": "\n▣\n▣\n▣",
      "image": "娃娃展示柜",
      "effectDescription": "增加#{3}格槽位。\n槽位上的#[娃娃]触发时：球速${+10%}，持续#{2}秒。",
      "description": "这也是背包？",
      "bagEffect": {
        "type": "trigger_speed",
        "value": 0.1,
        "duration": 2000,
        "targetTags": [
          "doll"
        ]
      }
    },
    "pet_bag": {
      "id": "pet_bag",
      "name": "宠物笼",
      "type": "bag",
      "rarity": "epic",
      "shapePattern": "\n▣□▣\n▣▣▣",
      "image": "宠物笼",
      "effectDescription": "增加#{5}格槽位。\n槽位上的#[生物]触发时：获得#{1}层![庇护]。",
      "description": "小动物友好型背包。",
      "bagEffect": {
        "type": "shelter_on_creature_trigger",
        "value": 1,
        "targetTags": [
          "creature"
        ]
      }
    },
    "void_interlayer": {
      "id": "void_interlayer",
      "name": "虚无夹层",
      "type": "bag",
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "虚无夹层",
      "bagVoid": true,
      "effectDescription": "!{虚无}：不参与轨道计算。\n增加#{2}格槽位。\n槽位上的物品触发时：球速${+20%}，持续#{1.5}秒。",
      "description": "夹层之间，虚无缝隙。",
      "bagEffect": {
        "type": "trigger_speed",
        "value": 0.2,
        "duration": 1500
      }
    },
    "void_pouch": {
      "id": "void_pouch",
      "name": "虚空袋",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "虚空袋",
      "bagVoid": true,
      "effectDescription": "!{虚无}：不参与轨道计算。\n增加#{1}格槽位。",
      "description": "宇宙，暗物质，巴拉巴拉。"
    },
    "black_box": {
      "id": "black_box",
      "name": "黑盒子",
      "type": "bag",
      "rarity": "legendary",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "黑盒子",
      "bagVoid": true,
      "effectDescription": "!{虚无}：不参与轨道计算。\n增加#{4}格槽位。\n格子上的物品计数增加时：恢复${1%}最大生命值。",
      "description": "没人知道盒子里发生了什么。",
      "bagEffect": {
        "type": "heal_on_counter",
        "value": 1
      }
    },
    "sacred_pouch": {
      "id": "sacred_pouch",
      "name": "圣物袋",
      "type": "bag",
      "rarity": "epic",
      "shapePattern": "\n▣▣▣\n▣▣▣\n▣▣▣",
      "image": "圣物袋",
      "effectDescription": "增加#{9}格槽位。\n背包上的武器触发时：恢复${1%}最大生命值。",
      "description": "开过光的探险者背包。",
      "bagEffect": {
        "type": "heal_on_weapon_trigger",
        "value": 1
      }
    },
    "hex_cross_bag": {
      "id": "hex_cross_bag",
      "name": "咒术十字包",
      "type": "bag",
      "rarity": "legendary",
      "shapePattern": "\n□▣□\n▣▣▣\n□▣□",
      "image": "咒术十字包",
      "effectDescription": "增加#{5}格槽位。\n槽位上的物品触发时：随机给予一个敌人${1}层负面状态。",
      "description": "感觉不妙。",
      "bagEffect": {
        "type": "debuff_on_trigger",
        "value": 1
      }
    },
    "hunter_pack": {
      "id": "hunter_pack",
      "name": "猎人背包",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "\n▣▣\n▣▣\n▣▣",
      "image": "猎人背包",
      "effectDescription": "增加#{6}格槽位。\n槽位上的#[武器]增加${10%}暴击率。",
      "description": "真有猎人用这个吗？",
      "bagEffect": {
        "type": "crit",
        "value": 10,
        "targetTypes": [
          "weapon"
        ]
      }
    },
    "valor_pack": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "valor_pack",
      "name": "斗志背囊",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "斗志背囊",
      "effectDescription": "增加#{4}格槽位。\n背包上的#[武器]触发时：获得!{1}层![强力]。",
      "description": "历尽沧桑便是动力来源。",
      "bagEffect": {
        "type": "strength_on_weapon_trigger",
        "value": 1,
        "targetTypes": [
          "weapon"
        ]
      }
    },
    "arcane_pocket": {
      "id": "arcane_pocket",
      "name": "秘法口袋",
      "type": "bag",
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "image": "秘法口袋",
      "effectDescription": "增加#{2}格槽位。\n槽位上的物品触发时：获得#{1}层![魔力]。",
      "description": "口袋里缝着一颗碎魔晶。",
      "bagEffect": {
        "type": "mana_on_trigger",
        "value": 1
      },
      "tags": [
        "magic"
      ]
    },
    "piggy_bag": {
      "id": "piggy_bag",
      "name": "猪猪储物包",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "\n▣▣",
      "image": "猪猪储物包",
      "effectDescription": "增加#{2}格槽位。\n背包上的#[武器]触发时：计数${+1}，最多${200}。\n售出时获得等同于计数的金币。",
      "description": "存钱罐？不，存刀罐。",
      "bagEffect": {
        "type": "counter_on_weapon_trigger",
        "value": 1
      },
      "counterDisplay": {
        "template": "{count}g",
        "color": "text-yellow-400"
      },
      "sellCounterAsGold": true,
      "initialPersistentCount": 0,
      "maxPersistentCount": 200
    },
    "treasure_basin": {
      "id": "treasure_basin",
      "name": "聚宝盆",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "\n▣▣▣\n▣▣▣",
      "image": "聚宝盆",
      "effectDescription": "增加#{6}格槽位。\n背包上的物品由触发球触发时：获得!{1}金币（每场战斗最多获得${50}金币）。",
      "description": "财气入盆，触球成金。",
      "bagEffect": {
        "type": "gold_on_ball_trigger",
        "value": 1,
        "maxGoldPerBattle": 50
      }
    },
    "first_aid_kit": {
      "id": "first_aid_kit",
      "name": "急救箱",
      "type": "bag",
      "rarity": "rare",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "急救箱",
      "effectDescription": "增加#{4}格槽位。\n每转一圈恢复${4%}最大生命值（每场战斗最多触发!{5}次）。",
      "description": "关键时刻，救你一命。",
      "bagEffect": {
        "type": "heal_on_lap",
        "value": 4,
        "maxTriggers": 5
      }
    },
    "fish_bag": {
      "id": "fish_bag",
      "name": "鱼形包",
      "type": "bag",
      "rarity": "epic",
      "shapePattern": "\n□▣□\n▣▣▣\n▣▣□",
      "image": "鱼形包",
      "effectDescription": "增加#{6}格槽位。\n槽位上的物品触发时：球速${+10%}，持续#{0.5}秒。",
      "description": "鲤鱼跃龙门，越快越有福。",
      "bagEffect": {
        "type": "trigger_speed",
        "value": 0.1,
        "duration": 500
      }
    },
    "sleeve_hidden_pouch": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "sleeve_hidden_pouch",
      "name": "袖里暗囊",
      "type": "bag",
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "袖里暗囊",
      "effectDescription": "增加#{1}格槽位。\n背包上的物品具有$[暗器]标签。",
      "description": "袖中方寸，暗器自成。",
      "bagGrantTags": [
        "hidden_weapon"
      ]
    }
  },
  "WeaponItems": {
    "stone": {
      "id": "stone",
      "name": "板砖",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 4,
          "damageType": "physical",
          "staminaCost": 5,
          "interruptChance": 20
        }
      },
      "image": "砖头",
      "effectDescription": "击中敌人时：有${20%}概率![打断]敌人。",
      "description": "以德服人。",
      "tags": [
        "melee",
        "ranged",
        "projectile"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "knock"
    },
    "iron_sword": {
      "id": "iron_sword",
      "name": "铁剑",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 10,
          "damageType": "physical",
          "staminaCost": 10
        }
      },
      "image": "铁剑",
      "description": "朴实无华",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing"
    },
    "heavy_greatsword": {
      "id": "heavy_greatsword",
      "name": "厚重大剑",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 50,
          "damageType": "physical",
          "staminaCost": 15,
          "minPlayerStatusStacksToTrigger": {
            "statusType": "strength",
            "stacks": 5
          }
        }
      },
      "image": "厚重大剑",
      "effectDescription": "![强力]小于!{5}层时：无法触发。",
      "description": "沉重到需要力量先点头。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "heavySword",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "strength_emblem",
        "iron_sword"
      ]
    },
    "flame_sword": {
      "id": "flame_sword",
      "name": "火焰剑",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 10,
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 3
            }
          ]
        }
      },
      "image": "火焰剑",
      "effectDescription": "击中敌人时：施加!{3}层![灼烧]。",
      "description": "烈火铸就的利刃，斩击如焰。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "iron_sword",
        "embers"
      ]
    },
    "dual_blade": {
      "id": "dual_blade",
      "name": "双头剑",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣\n▣\n◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 10,
          "damageType": "physical",
          "staminaCost": 10
        }
      },
      "image": "双头剑",
      "effectDescription": "",
      "description": "一头切肉，一头切菜。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "iron_sword",
        "iron_sword"
      ]
    },
    "dual_snake_bite": {
      "id": "dual_snake_bite",
      "name": "双头蛇咬",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣\n◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 10,
          "applyEnemyStatus": [
            {
              "type": "poison",
              "stacks": 2
            }
          ]
        }
      },
      "image": "双头蛇咬",
      "effectDescription": "击中敌人时：施加!{2}层![中毒]。",
      "description": "一头是蛇，另一头也是蛇。",
      "tags": [
        "melee",
        "poison"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dual_blade",
        "serpent_ring"
      ]
    },
    "thornchain_dual_blade": {
      "id": "thornchain_dual_blade",
      "name": "棘链双头刃",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣\n◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 10,
          "incrementOwnCounterOnHit": 1,
          "applyPlayerStatusFromOwnCounterOnHit": [
            {
              "type": "thorns",
              "multiplier": 1
            }
          ]
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-emerald-300"
      },
      "image": "棘链双头刃",
      "effectDescription": "击中敌人时：计数${+1}，获得等同于计数层数的![荆棘]。",
      "description": "蔷薇缠刃，愈斩愈刺。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dual_blade",
        "rose_brooch"
      ]
    },
    "apprentice_staff": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "apprentice_staff",
      "name": "见习法杖",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 20,
          "damageType": "magic",
          "manaCost": 1,
          "staminaCost": 0
        }
      },
      "image": "见习法杖",
      "description": "实习法师，保持车距。",
      "tags": [
        "ranged",
        "magic"
      ]
    },
    "ritual_wand": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "ritual_wand",
      "name": "仪式短杖",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "magic",
          "manaCost": 2,
          "staminaCost": 0,
          "applyEnemyStatus": [
            {
              "type": "weak",
              "stacks": 2,
              "timing": "trigger"
            }
          ]
        }
      },
      "image": "仪式短杖",
      "effectDescription": "触发时：施加!{2}层![虚弱]。",
      "description": "原来还能近战使用？",
      "tags": [
        "magic",
        "ranged",
        "melee"
      ],
      "triggerSoundEffect": "magic"
    },
    "thunder_ritual_wand": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "thunder_ritual_wand",
      "name": "附雷短杖",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 18,
          "damageType": "magic",
          "manaCost": 2,
          "staminaCost": 0,
          "applyEnemyStatus": [
            {
              "type": "weak",
              "stacks": 2,
              "timing": "trigger"
            },
            {
              "type": "slow",
              "stacks": 2,
              "timing": "trigger"
            }
          ],
          "speedBoostPerEnemyNegativeStatusOnHit": {
            "value": 0.1,
            "durationMs": 1000
          }
        }
      },
      "image": "附雷短杖",
      "effectDescription": "触发时：施加!{2}层![虚弱]和!{2}层![凝滞]。\n击中敌人时：敌人每有一种不同负面状态，球速${+10%}，持续#{1}秒。",
      "description": "带电的棒状物。",
      "tags": [
        "magic",
        "ranged",
        "melee"
      ],
      "triggerSoundEffect": "lightning",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "ritual_wand",
        "lightning_ball"
      ]
    },
    "mana_plunder_wand": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "mana_plunder_wand",
      "name": "夺魔杖",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 20,
          "damageType": "magic",
          "manaCost": 2,
          "staminaCost": 0,
          "manaGainPercentOfDamageDealt": 30
        }
      },
      "image": "夺魔杖",
      "effectDescription": "击中敌人时：获得等同于实际造成伤害值%{30%}的![魔力]。",
      "description": "杖端像钩爪一样拽回散逸的魔流。",
      "tags": [
        "magic",
        "ranged",
        "melee"
      ],
      "triggerSoundEffect": "magic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "ritual_wand",
        "mana_siphon_ring"
      ]
    },
    "spirit_frog": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "spirit_frog",
      "name": "灵蛙",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n□□☆\n□☆☆\n☆☆▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 5,
          "damageType": "magic",
          "triggerSource": [
            "buff"
          ],
          "applyRandomPositiveStatusOnHit": {
            "stacks": 1
          },
          "staminaCost": 0
        }
      },
      "manaConsumeBuffTrigger": {
        "buffPointType": "star",
        "triggerSelfRandomEnemy": true
      },
      "image": "灵蛙",
      "effectDescription": "☆位置的物品消耗![魔力]时：攻击随机敌人。\n击中敌人时：获得!{1}层随机正面状态。",
      "description": "月沼里跃出的灵蛙，会追着魔力吐出光泡。",
      "tags": [
        "creature",
        "magic"
      ],
      "triggerAnimation": "vibrate",
      "triggerSoundEffect": "iceMagic"
    },
    "heal_block_staff": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "heal_block_staff",
      "name": "禁疗法杖",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 24,
          "damageType": "magic",
          "manaCost": 1,
          "staminaCost": 0,
          "applyEnemyStatus": [
            {
              "type": "heal_block",
              "stacks": 2
            }
          ]
        }
      },
      "image": "禁疗法杖",
      "effectDescription": "击中敌人时：施加!{2}层![禁疗]。",
      "description": "让伤口拒绝愈合。",
      "tags": [
        "ranged",
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "apprentice_staff",
        "heal_block_emblem"
      ]
    },
    "exorcism_staff": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "exorcism_staff",
      "name": "驱魔法杖",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 24,
          "damageType": "magic",
          "manaCost": 1,
          "staminaCost": 0,
          "removeEnemyPositiveOnTrigger": 5
        }
      },
      "image": "驱魔法杖",
      "effectDescription": "击中敌人时：移除敌人${5}层正面状态。",
      "description": "妖魔鬼怪快走开。",
      "tags": [
        "ranged",
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "apprentice_staff",
        "exorcism_order"
      ]
    },
    "anti_magic_scepter": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "anti_magic_scepter",
      "name": "禁魔权杖",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 50,
          "damageType": "magic",
          "manaCost": 2,
          "staminaCost": 0,
          "removeAllEnemyPositiveOnTrigger": true,
          "applyEnemyStatus": [
            {
              "type": "heal_block",
              "stacks": 5,
              "timing": "trigger"
            }
          ]
        }
      },
      "image": "禁魔权杖",
      "effectDescription": "触发时：移除敌人的全部正面状态并施加!{5}层![禁疗]。",
      "description": "此处禁止治疗。",
      "tags": [
        "ranged",
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "exorcism_staff",
        "heal_block_staff"
      ]
    },
    "dagger": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "dagger",
      "name": "匕首",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 6,
          "critRate": 10
        }
      },
      "image": "匕首",
      "description": "小巧锋利，杀手必备。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger"
    },
    "twin_daggers": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "twin_daggers",
      "name": "双刀",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n◉◉\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 8,
          "critRate": 30,
          "critDamage": 150
        }
      },
      "image": "双刀",
      "description": "两刃贴身，一前一后。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger"
    },
    "arcane_twin_blades": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "arcane_twin_blades",
      "name": "奥术双刃",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉◉\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 10,
          "damageType": "magic",
          "staminaCost": 8,
          "critRate": 30,
          "critDamage": 150,
          "applyPlayerStatus": [
            {
              "type": "mana",
              "stacks": 3
            }
          ],
          "critRatePerPlayerStatusStack": {
            "statusType": "mana",
            "value": 5,
            "includePendingStacks": true
          }
        }
      },
      "image": "奥术双刃",
      "effectDescription": "触发时：获得!{3}层![魔力]。\n每有!{1}层![魔力]，暴击率${+5%}。",
      "description": "刃脊流着冷蓝色的咒光。",
      "tags": [
        "melee",
        "hidden_weapon",
        "magic"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "twin_daggers",
        "magic_emblem"
      ]
    },
    "frenzy_twin_blades": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "frenzy_twin_blades",
      "name": "狂心双刃",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉◉\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 10,
          "damageType": "physical",
          "staminaCost": 8,
          "critRate": 30,
          "critDamage": 150,
          "applyPlayerStatus": [
            {
              "type": "frenzy",
              "stacks": 2
            }
          ],
          "critRatePerPlayerStatusStack": {
            "statusType": "frenzy",
            "value": 5,
            "includePendingStacks": true
          }
        }
      },
      "image": "狂心双刃",
      "effectDescription": "触发时：获得!{2}层![狂热]。\n每有!{1}层![狂热]，暴击率${+5%}。",
      "description": "这可太猛了。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "twin_daggers",
        "frenzy_emblem"
      ]
    },
    "arrogance": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "arrogance",
      "name": "狂妄",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉◉\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 8,
          "critRate": 30,
          "critDamage": 150,
          "applyPlayerStatus": [
            {
              "type": "frenzy",
              "stacks": 3
            }
          ],
          "minBallLoopTimeReductionOnTrigger": {
            "amount": 0.01,
            "minSeconds": 0.1,
            "maxReduction": 1
          }
        }
      },
      "image": "狂妄",
      "effectDescription": "触发时：获得!{3}层![狂热]，触发球单圈最短用时限制降低${0.01}秒（最高降低${1}秒）。",
      "description": "我发狂了。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "frenzy_twin_blades",
        "frenzy_conduit"
      ],
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-red-300"
      }
    },
    "frostbound_twin_blades": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "frostbound_twin_blades",
      "name": "霜缚双刃",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉◉\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 10,
          "damageType": "magic",
          "staminaCost": 8,
          "manaCost": 2,
          "critRate": 30,
          "critDamage": 150,
          "applyEnemyStatusFromOwnCounter": [
            {
              "type": "frost",
              "multiplier": 1
            }
          ]
        }
      },
      "image": "霜缚双刃",
      "effectDescription": "获得![魔力]时：计数${+1}。\n触发时：施加等同于计数的![霜冻]。",
      "description": "做菜能保鲜，打架也能保命。",
      "tags": [
        "melee",
        "hidden_weapon",
        "magic"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "arcane_twin_blades",
        "frost_pendant"
      ],
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countBuffPointTriggers": false,
        "countPlayerStatusChange": {
          "statusType": "mana",
          "changeTypes": [
            "gain"
          ]
        },
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-cyan-300"
      }
    },
    "fruit_knife": {
      "id": "fruit_knife",
      "name": "水果刀",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 8,
          "incrementOwnCounterOnTrigger": 1
        }
      },
      "image": "水果刀",
      "effectDescription": "触发时：计数${+1}。\n战斗结束时：有（计数×${10%}）概率获得一个$[水果]。",
      "description": "魔物？水果！",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "despair_blade",
        "apple",
        "apple"
      ],
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "battleEndEffects": [
        {
          "type": "chance_add_random_reward_by_tag_from_counter",
          "tag": "fruit",
          "chancePerCounter": 10
        }
      ]
    },
    "serrated_dagger": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "serrated_dagger",
      "name": "锯齿短匕",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣\n◆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 8,
          "critRate": 10,
          "critRateMultiplierOnEnemyStatus": {
            "statusType": "stun",
            "multiplier": 10
          }
        },
        "diamond": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 9,
          "applyEnemyStatus": [
            {
              "type": "stun",
              "stacks": 2,
              "chance": 20
            }
          ]
        }
      },
      "image": "锯齿短匕",
      "effectDescription": "▲触发：攻击![眩晕]状态敌人时：必定暴击。\n◆触发：击中敌人时：有${20%}概率施加!{2}层![眩晕]。",
      "description": "只打顺风局。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dagger",
        "stone"
      ]
    },
    "throwing_dart": {
      "id": "throwing_dart",
      "name": "飞镖",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 5
        }
      },
      "image": "飞镖",
      "description": "小飞镖，大梦想。",
      "tags": [
        "ranged",
        "projectile",
        "hidden_weapon"
      ],
      "triggerAnimation": "spin"
    },
    "poison_fang": {
      "id": "poison_fang",
      "name": "毒牙",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 4,
          "applyRandomEnemyStatus": [
            {
              "type": "poison",
              "stacks": 2
            }
          ]
        }
      },
      "image": "毒牙",
      "effectDescription": "触发时：施加给随机敌人%{2}层![中毒]。",
      "description": "不知从什么东西嘴里拔出来的。",
      "tags": [
        "melee",
        "poison"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "hiHat"
    },
    "poison_dart": {
      "id": "poison_dart",
      "name": "毒飞镖",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 5,
          "applyEnemyStatus": [
            {
              "type": "poison",
              "stacks": 2
            }
          ]
        }
      },
      "image": "毒飞镖",
      "effectDescription": "击中敌人时：施加!{2}层![中毒]。",
      "description": "拿的时候小心点。",
      "tags": [
        "ranged",
        "projectile",
        "hidden_weapon",
        "poison"
      ],
      "triggerAnimation": "spin",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "throwing_dart",
        "poison_fang"
      ]
    },
    "poison_mist_rose": {
      "id": "poison_mist_rose",
      "name": "毒雾蔷薇",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 10,
          "applyAllEnemiesStatus": [
            {
              "type": "poison",
              "stacks": 3
            }
          ],
          "applyPlayerStatus": [
            {
              "type": "poison",
              "stacks": 1
            }
          ]
        }
      },
      "image": "毒雾蔷薇",
      "effectDescription": "触发时：施加给全体敌人%{3}层![中毒]，施加给自身%{1}层![中毒]。",
      "description": "谁放的屁？",
      "tags": [
        "poison"
      ],
      "triggerSoundEffect": "poisonRose"
    },
    "venom_dagger": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "venom_dagger",
      "name": "剧毒匕首",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 8,
          "critRate": 10,
          "applyEnemyStatus": [
            {
              "type": "poison",
              "stacks": 2,
              "timing": "trigger"
            }
          ],
          "critRatePerEnemyStatusStack": {
            "statusType": "poison",
            "value": 5
          }
        }
      },
      "image": "剧毒匕首",
      "effectDescription": "触发时：施加!{2}层![中毒]。\n敌人每有!{1}层![中毒]，暴击率增加${5%}。",
      "description": "刀锋越绿，心跳越快。",
      "tags": [
        "melee",
        "hidden_weapon",
        "poison"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dagger",
        "poison_fang"
      ]
    },
    "venom_hatch_blade": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "venom_hatch_blade",
      "name": "溃蛹",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□◉\n□▣\n☆▣☆\n□☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 10,
          "damageType": "physical",
          "staminaCost": 8,
          "critRate": 15,
          "applyEnemyStatus": [
            {
              "type": "poison",
              "stacks": 3,
              "timing": "trigger"
            }
          ],
          "bonusPhysicalDamageFromEnemyStatusCounter": {
            "statusType": "poison",
            "includePendingStacks": true,
            "damageType": "poison"
          }
        }
      },
      "counterFromBuffTargets": {
        "buffPointType": "star",
        "targetTag": "poison",
        "countPerItem": 1
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-lime-300"
      },
      "image": "溃蛹",
      "effectDescription": "☆位置每有一个$[毒]物品：计数${+1}。\n触发时：施加!{3}层![中毒]，攻击附加敌人（![中毒]层数×计数）的中毒伤害。",
      "description": "毒到极致。",
      "tags": [
        "melee",
        "hidden_weapon",
        "poison"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "venom_dagger",
        "corruption_seed"
      ]
    },
    "feather_arrow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "feather_arrow",
      "name": "羽木箭",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 5,
          "triggerSource": [
            "medium"
          ]
        }
      },
      "image": "羽木箭",
      "effectDescription": "无法被触发球触发。",
      "description": "箭矢如羽，轻盈如风。",
      "tags": [
        "ranged",
        "projectile"
      ],
      "triggerSoundEffect": "arrow"
    },
    "heavy_hammer": {
      "id": "heavy_hammer",
      "name": "重锤",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉▣▣▣◉\n□□▣\n□□▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 15,
          "applyEnemyStatus": [
            {
              "type": "stun",
              "stacks": 2,
              "chance": 20
            }
          ]
        }
      },
      "image": "重锤",
      "effectDescription": "击中敌人时：有${20%}概率施加!{2}层![眩晕]。",
      "description": "八十...八十...",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "hammer"
    },
    "whirlwind_hammer": {
      "id": "whirlwind_hammer",
      "name": "旋风锤",
      "type": "weapon",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "heavy_hammer",
        "nimble_wraps"
      ],
      "shapePattern": "\n◉▣▣▣◉\n□□▣\n□□▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 15,
          "damageAllEnemies": true,
          "applyEnemyStatus": [
            {
              "type": "stun",
              "stacks": 2,
              "chance": 20
            }
          ]
        }
      },
      "image": "旋风锤",
      "effectDescription": "触发时：攻击全体敌人。\n击中敌人时：有${20%}概率施加!{2}层![眩晕]。",
      "description": "不要急，人人有份。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "hammer"
    },
    "sacred_hammer": {
      "id": "sacred_hammer",
      "name": "圣锤",
      "type": "weapon",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "heavy_hammer",
        "holy_emblem"
      ],
      "shapePattern": "\n◉▣▣▣◉\n◉▣▣▣◉\n□□▣\n□□▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 15,
          "applyEnemyStatus": [
            {
              "type": "stun",
              "stacks": 2,
              "chance": 20
            }
          ],
          "triggerChanceStatus": [
            {
              "chance": 10,
              "statusType": "shelter",
              "stacks": 1,
              "chancePercentPerEnemyNegativeStatus": 5
            }
          ]
        }
      },
      "image": "圣锤",
      "effectDescription": "击中敌人时：有${20%}概率施加!{2}层![眩晕]。\n触发时：有${10%}概率获得!{1}层![庇护]，敌人每有一种不同的负面状态，概率${+5%}。",
      "description": "开光之锤。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "hammer"
    },
    "blood_bat": {
      "id": "blood_bat",
      "name": "血蝠",
      "type": "weapon",
      "rarity": "special",
      "shapePattern": "\n▣◉\n",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "maxHpOnHit": 2,
          "staminaCost": 5
        }
      },
      "image": "血蝠",
      "effectDescription": "击中敌人时：增加!{2}点最大生命值。",
      "description": "吸血有什么用",
      "noShop": true,
      "noDirectObtain": true,
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "bat"
    },
    "lifeleech_bat": {
      "id": "lifeleech_bat",
      "name": "噬生蝠",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n▣◉\n",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "maxHpOnHit": 3,
          "staminaCost": 5
        }
      },
      "image": "噬生蝠",
      "effectDescription": "击中敌人时：增加!{3}点最大生命值。",
      "description": "吸，快给我吸。",
      "noShop": true,
      "noDirectObtain": true,
      "tags": [
        "creature"
      ],
      "recipe": [
        "blood_bat",
        "life_emblem"
      ],
      "triggerSoundEffect": "bat"
    },
    "blood_sword": {
      "id": "blood_sword",
      "name": "饮血剑",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n□◉□\n☆▣☆\n☆▣☆\n□▣□",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 10
        }
      },
      "lifeSteal": {
        "basePercent": 50,
        "bonusPerItem": 10,
        "bonusItemType": "accessory"
      },
      "image": "饮血剑",
      "effectDescription": "击中敌人时：恢复造成伤害${50%}的生命值，☆位置每有一个#[配饰]增加${10%}。",
      "description": "以汝之血，铸吾之刃。",
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "tags": [
        "melee"
      ],
      "recipe": [
        "iron_sword",
        "blood_stone"
      ]
    },
    "axe": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "axe",
      "name": "斧头",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n▣▣◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 15,
          "damageType": "physical",
          "staminaCost": 12,
          "interruptChance": 20
        }
      },
      "image": "斧头",
      "effectDescription": "击中敌人时：有${20%}概率![打断]敌人。",
      "description": "磨刀不误砍柴工。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "axe"
    },
    "blazing_axe": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "blazing_axe",
      "name": "烈焰战斧",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n▣▣◉\n▣▣◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 12,
          "interruptChance": 20,
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 3
            }
          ]
        }
      },
      "image": "烈焰战斧",
      "effectDescription": "击中敌人时：有${20%}概率![打断]敌人，施加!{3}层![灼烧]。",
      "description": "烧烧烧。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "axe",
        "embers"
      ]
    },
    "ice_crystal_axe": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "ice_crystal_axe",
      "name": "冰晶斧",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n▣▣◉\n▣▣◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 12,
          "interruptChance": 20,
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 3
            },
            {
              "type": "slow",
              "stacks": 1
            }
          ]
        }
      },
      "image": "冰晶斧",
      "effectDescription": "击中敌人时：有${20%}概率![打断]敌人，施加!{3}层![霜冻]和!{1}层![凝滞]。",
      "description": "冻住，再打断。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "axe",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "axe",
        "frost_emblem"
      ]
    },
    "berserker_axe": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "berserker_axe",
      "name": "狂战斧",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉▣▣▣◉\n◉▣▣▣◉\n□□▣□\n□□▣□",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 15,
          "interruptChance": 20,
          "applyPlayerStatus": [
            {
              "type": "strength",
              "stacks": 1
            }
          ],
          "strengthBonusMultiplier": 2
        }
      },
      "image": "狂战斧",
      "effectDescription": "击中敌人时：有${30%}概率![打断]敌人。\n触发时：获得${1}层![强力]。\n![强力]状态的攻击加成!{翻倍}。",
      "description": "砍翻一切。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "axe",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "axe",
        "strength_emblem"
      ]
    },
    "blood_wrath": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "blood_wrath",
      "name": "血怒",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n▣▣◉\n▣▣◉\n▣□\n▣□",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 12,
          "interruptChance": 30,
          "applyPlayerStatus": [
            {
              "type": "strength",
              "stacks": 3
            }
          ],
          "strengthBonusMultiplierFromOwnCounter": 1
        }
      },
      "onLoopComplete": {
        "incrementOwnCounter": 1
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-red-400"
      },
      "image": "血怒",
      "effectDescription": "击中敌人时：有${30%}概率![打断]敌人。\n触发时：获得!{3}层![强力]。\n触发球转满一圈时：计数${+1}。\n![强力]状态的攻击加成倍率等同于计数。",
      "description": "我砍，我砍，我砍砍砍。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "axe",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "berserker_axe",
        "momentum_pendant_ring"
      ]
    },
    "hedgehog_ball": {
      "id": "hedgehog_ball",
      "name": "刺猬球",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 6,
          "onPlayerHit": true,
          "triggerSource": [
            "enemy_attack"
          ]
        }
      },
      "image": "刺猬球",
      "effectDescription": "被敌人攻击时触发：攻击该敌人。",
      "description": "人不惹我，我不惹人。",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "hedgehog"
    },
    "venomous_hedgehog": {
      "id": "venomous_hedgehog",
      "name": "毒刺球",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 6,
          "onPlayerHit": true,
          "triggerSource": [
            "enemy_attack"
          ],
          "applyEnemyStatus": [
            {
              "type": "poison",
              "stacks": 3
            }
          ]
        }
      },
      "image": "毒刺球",
      "effectDescription": "被敌人攻击时触发：攻击该敌人并施加%{3}层![中毒]。",
      "description": "人若犯我，必受其毒。",
      "tags": [
        "creature",
        "poison"
      ],
      "triggerSoundEffect": "hedgehog",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "hedgehog_ball",
        "poison_fang"
      ]
    },
    "pounce_boxer": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "pounce_boxer",
      "name": "跃拳袋鼠",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n☆☆▣\n☆☆▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 6,
          "damageType": "physical",
          "interruptChance": 15,
          "triggerSource": [
            "periodic"
          ],
          "staminaCost": 4
        }
      },
      "battlePeriodicEffects": {
        "interval": 3,
        "staminaCost": 5,
        "intervalReductionPerBuff": {
          "buffPointType": "star",
          "targetType": "defense",
          "secondsPerItem": 0.5
        },
        "triggerSelf": {
          "triggerType": "self",
          "target": "random_enemy"
        },
        "effects": []
      },
      "image": "跃拳袋鼠",
      "effectDescription": "每隔#{3}秒：攻击随机敌人。\n击中敌人时：有${15%}概率![打断]敌人。\n☆位置每有一个#[防具]，间隔降低#{0.5}秒。",
      "description": "短尾一蹬，拳风先到。",
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-orange-300"
      },
      "tags": [
        "creature",
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "knuckle"
    },
    "blowdart_fox": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "blowdart_fox",
      "name": "吹箭小狸",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n☆☆☆▣\n☆☆▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 12,
          "damageType": "physical",
          "triggerSource": [
            "counter"
          ],
          "applyRandomNegativeStatusOnHit": {
            "stacks": 1
          },
          "staminaCost": 6
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current_over_max",
        "maxCount": 1,
        "resetOnMax": true,
        "countTargetTag": "hidden_weapon",
        "countBuffPointTypes": [
          "star"
        ],
        "hideCounterDisplay": true,
        "onMaxEffects": [
          {
            "type": "trigger_self_random_enemy",
            "value": 1
          }
        ]
      },
      "image": "吹箭小狸",
      "effectDescription": "☆位置的$[暗器]触发时：攻击随机敌人。\n击中敌人时：施加!{1}层随机负面状态。",
      "description": "细管一吐，狐影先行。",
      "tags": [
        "creature",
        "hidden_weapon",
        "ranged"
      ],
      "triggerAnimation": "thrust",
      "triggerSoundEffect": "dart"
    },
    "toy_hammer": {
      "id": "toy_hammer",
      "name": "玩具锤",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n☆□☆▣▣▣☆□☆\n□☆□▣▣▣□☆\n□□□□▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 15,
          "removeEnemyPositiveStacks": 3,
          "applyEnemyStatus": [
            {
              "type": "stun",
              "stacks": 2,
              "chance": 20,
              "timing": "hit"
            }
          ],
          "triggerSource": [
            "counter"
          ]
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current_over_max",
        "maxCount": 1,
        "resetOnMax": true,
        "countTargetTag": "doll",
        "countBuffPointTypes": [
          "star"
        ],
        "hideCounterDisplay": true,
        "onMaxEffects": [
          {
            "type": "trigger_self_random_enemy",
            "value": 1
          }
        ]
      },
      "image": "玩具锤",
      "effectDescription": "☆位置的$[娃娃]触发时：攻击随机敌人。\n击中敌人时：移除敌人${3}层正面状态。\n击中敌人时：有${20%}概率施加!{2}层![眩晕]。",
      "description": "看着像哄小孩的玩具，砸下去却一点都不温柔。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "hammer",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "clockwork",
        "heavy_hammer"
      ]
    },
    "dragon_claw": {
      "id": "dragon_claw",
      "name": "龙爪",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n□☆☆□\n□☆☆□\n◉▣▣◉\n□☆☆□\n□☆☆□",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 5,
          "critRate": 10,
          "critDamage": 150
        }
      },
      "image": "龙爪",
      "effectDescription": "战斗开始时：获得!{10}耐力。\n☆位置每有一个#[配饰]，增加${5%}暴击率。",
      "description": "不要戴着上厕所。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "knuckle",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "stamina_gloves",
        "dragon_fang"
      ],
      "battleStartStamina": {
        "baseValue": 10
      },
      "selfBuffsFromAdjacent": {
        "targetType": "accessory",
        "addCritRate": 5
      }
    },
    "spear": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "spear",
      "name": "枪矛",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 10,
          "removeEnemyArmor": 4
        }
      },
      "image": "枪矛",
      "effectDescription": "攻击敌人前：移除目标${4}层![护甲]。",
      "description": "一点寒芒先到。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "thrust"
    },
    "lightning_spear": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "lightning_spear",
      "name": "雷枪",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 10,
          "applyEnemyStatus": [
            {
              "type": "slow",
              "stacks": 2
            }
          ]
        }
      },
      "image": "雷枪",
      "effectDescription": "击中敌人时：施加!{2}层![凝滞]。",
      "description": "雷枪不是扔出去的吗？",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "thrust",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "spear",
        "lightning_ball"
      ]
    },
    "thunderpiercer_spear": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "thunderpiercer_spear",
      "name": "贯雷之枪",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 20,
          "damageType": "physical",
          "staminaCost": 10,
          "removeAllEnemyPositiveOnTrigger": true,
          "applyEnemyStatus": [
            {
              "type": "slow",
              "stacks": 3
            }
          ]
        }
      },
      "image": "贯雷之枪",
      "effectDescription": "攻击敌人前：移除敌人的全部正面状态。\n击中敌人时：施加!{3}层![凝滞]。",
      "description": "看着就适合用来屠龙。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "thrust",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "lightning_spear",
        "omen_badge",
        "exorcism_order"
      ]
    },
    "spear_shield_combo": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "spear_shield_combo",
      "name": "矛盾组合",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◆▣▣□\n▣▣▣▣◉\n◆▣▣□",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 12,
          "removeEnemyArmorPercent": 50
        },
        "diamond": {
          "staminaCost": 10,
          "applyPlayerStatus": [
            {
              "type": "armor",
              "stacks": 8
            }
          ]
        }
      },
      "triggerPointOverrides": [
        {
          "fromX": 0,
          "fromY": 1,
          "fromSide": 0,
          "toX": 1,
          "toY": 0,
          "toSide": 3
        },
        {
          "fromX": 0,
          "fromY": 1,
          "fromSide": 2,
          "toX": 1,
          "toY": 2,
          "toSide": 3
        }
      ],
      "image": "矛盾组合",
      "effectDescription": "▲触发时：移除目标%{50%}![护甲]。\n◆触发时：获得${8}层![护甲]。",
      "description": "最好的防守就是进攻，最好的进攻就是防守。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "thrust",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "spear",
        "heavy_shield"
      ]
    },
    "kind_spear": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "kind_spear",
      "name": "善良之枪",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 10,
          "damageType": "physical"
        }
      },
      "triggerPointSideEffects": [
        {
          "sides": [
            1,
            3
          ],
          "stats": {
            "damage": 20,
            "damageType": "physical"
          }
        },
        {
          "sides": [
            0,
            2
          ],
          "stats": {
            "healPercent": 5
          }
        }
      ],
      "image": "善良之枪",
      "effectDescription": "触发点朝水平方向时造成伤害，触发点朝垂直方向时恢复%{5%}生命。",
      "description": "进攻与防守，只在一念之间。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "thrust",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "spear",
        "life_emblem"
      ]
    },
    "thousand_mechanism_umbrella": {
      "id": "thousand_mechanism_umbrella",
      "name": "千机伞",
      "type": "weapon",
      "rarity": "special",
      "shapePattern": "\n□□◉\n◉▣▣\n□▣▣◉\n□◉",
      "triggerTypeEffects": {
        "circle": {
          "attackValue": 10,
          "damageType": "physical",
          "staminaCost": 10,
          "critRate": 10,
          "critDamage": 100,
          "addDamageFromOwnPersistentCount": 1
        }
      },
      "triggerCounterEffects": {
        "counterKey": "thousand_mechanism_form",
        "modulo": 4,
        "effects": [
          {
            "count": 0,
            "stats": {
              "incrementOwnCounterOnTrigger": 1,
              "advanceOwnStateCounterAfterTrigger": {
                "key": "thousand_mechanism_form",
                "modulo": 4
              }
            }
          },
          {
            "count": 1,
            "stats": {
              "damage": 10,
              "advanceOwnStateCounterAfterTrigger": {
                "key": "thousand_mechanism_form",
                "modulo": 4
              }
            }
          },
          {
            "count": 2,
            "stats": {
              "healEqualToAttack": true,
              "advanceOwnStateCounterAfterTrigger": {
                "key": "thousand_mechanism_form",
                "modulo": 4
              }
            }
          },
          {
            "count": 3,
            "stats": {
              "armorEqualToAttack": true,
              "advanceOwnStateCounterAfterTrigger": {
                "key": "thousand_mechanism_form",
                "modulo": 4
              }
            }
          }
        ]
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countSourceTypes": [
          "ball"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "+{count}",
        "color": "text-red-400"
      },
      "image": "千机伞",
      "imageByTriggerSide": {
        "0": "千机伞-上",
        "1": "千机伞-右",
        "2": "千机伞-下",
        "3": "千机伞-左"
      },
      "imageByCounter": {
        "counterKey": "thousand_mechanism_form",
        "modulo": 4,
        "images": {
          "0": "千机伞-左",
          "1": "千机伞-右",
          "2": "千机伞-下",
          "3": "千机伞-上"
        }
      },
      "hideTriggerPointSideEffectStats": true,
      "effectDescription": "形态计数为${0}时触发：攻击!{+1}，形态计数+1。\n形态计数为${1}时触发：触发攻击，形态计数+1。\n形态计数为${2}时触发：恢复等同于攻击的生命值，形态计数+1。\n形态计数为${3}时触发：获得等同于攻击的![护甲]，形态计数清空。",
      "description": "伞骨藏锋，开合之间尽是机关。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "spin",
      "triggerSoundEffect": "slash",
      "noShop": true,
      "noDirectObtain": true
    },
    "dragon_lance": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "dragon_lance",
      "name": "龙枪",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 20,
          "damageType": "physical",
          "staminaCost": 10,
          "critRate": 20,
          "critDamage": 200,
          "critRateMultiplierOnEnemyStatus": {
            "statusType": "armor",
            "multiplier": 100
          }
        }
      },
      "image": "龙枪",
      "effectDescription": "攻击有![护甲]的敌人时：必定暴击。",
      "description": "龙牙嵌入枪锋，专破护甲。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "thrust",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "spear",
        "dragon_fang"
      ]
    },
    "skyburn_lance": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "skyburn_lance",
      "name": "焚天",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□□◉\n☆☆▣☆☆\n□□▣\n□□▣\n□□▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 20,
          "damageType": "physical",
          "staminaCost": 10,
          "addDamageFromOwnPersistentCount": 1,
          "critRate": 20,
          "critDamage": 200,
          "critRateMultiplierOnEnemyStatus": {
            "statusType": "armor",
            "multiplier": 100
          }
        }
      },
      "image": "焚天",
      "effectDescription": "攻击有![护甲]的敌人时：必定暴击。\n☆位置的物品由触发球触发时：伤害永久!{+1}。",
      "description": "烈焰沿枪脊奔涌，仿佛一刺便要焚尽长空。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "thrust",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dragon_lance",
        "blazing_verdict"
      ],
      "counterConfig": {
        "type": "persistent",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countSourceTypes": [
          "ball"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "+{count}",
        "color": "text-red-400"
      }
    },
    "magic_lance": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "magic_lance",
      "name": "魔戟",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n□◉□\n□▣☆\n◉▣☆\n□▣☆\n□▣☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 20,
          "damageType": "physical",
          "staminaCost": 12,
          "critRatePerPlayerStatusStack": {
            "statusType": "mana",
            "value": 5,
            "includePendingStacks": true
          }
        }
      },
      "triggerBonusStatuses": [
        {
          "statusType": "mana",
          "baseStacks": 2,
          "buffPointType": "star",
          "buffBonusPerItem": 1,
          "buffTargetTag": "magic",
          "target": "player",
          "timing": "trigger"
        }
      ],
      "image": "魔戟",
      "effectDescription": "触发时：获得${2}层![魔力]，☆位置每有一个$[魔法]物品额外${+1}层。\n每有!{1}层![魔力]，暴击率${+5%}。",
      "description": "近战法师的梦想。",
      "tags": [
        "melee",
        "magic"
      ],
      "triggerAnimation": "thrust",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "spear",
        "magic_emblem"
      ]
    },
    "starvein_lance": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "starvein_lance",
      "name": "星渊三叉戟",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 30,
          "damageType": "magic",
          "staminaCost": 12,
          "bonusMagicDamageFromOwnCounter": 1
        }
      },
      "image": "星渊三叉戟",
      "effectDescription": "获得或消耗![魔力]时：计数增加等同于（获得值/消耗值）。\n触发时：附加等同于计数的魔法伤害。",
      "description": "法师都馋哭了。",
      "tags": [
        "melee",
        "magic"
      ],
      "triggerAnimation": "thrust",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "magic_lance",
        "magic_gauntlet"
      ],
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countBuffPointTriggers": false,
        "countPlayerStatusChange": {
          "statusType": "mana",
          "changeTypes": [
            "gain",
            "consume"
          ],
          "incrementByChangeAmount": true
        },
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-sky-300"
      }
    },
    "shadow_dagger": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "shadow_dagger",
      "name": "暗影匕首",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 7,
          "damageType": "physical",
          "staminaCost": 6,
          "critRate": 30,
          "applyEnemyStatus": [
            {
              "type": "vulnerable",
              "stacks": 3,
              "chance": 50
            }
          ],
          "critRateMultiplierOnEnemyStatus": {
            "statusType": "vulnerable",
            "multiplier": 2
          }
        }
      },
      "image": "暗影匕首",
      "effectDescription": "击中敌人时：有${50%}概率施加!{3}层![易伤]。\n攻击![易伤]状态敌人时：暴击率翻倍。",
      "description": "柿子专挑软的捏。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dark_emblem",
        "dagger"
      ]
    },
    "magic_crystal_core": {
      "id": "magic_crystal_core",
      "name": "魔法晶核",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "magic",
          "manaCost": 1,
          "staminaCost": 5
        }
      },
      "image": "魔法晶核",
      "description": "注入魔力，投向敌人。",
      "tags": [
        "projectile",
        "magic"
      ],
      "triggerSoundEffect": "iceMagic"
    },
    "solitary_sword": {
      "id": "solitary_sword",
      "name": "孤高之剑",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□◉\n☆▣☆\n☆▣☆\n☆▣☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 40,
          "damageType": "physical",
          "staminaCost": 16
        }
      },
      "selfBuffsFromAdjacent": {
        "targetType": "weapon",
        "reduceDamage": 5
      },
      "image": "孤高之剑",
      "effectDescription": "☆位置每有一个#[武器]减少${5}攻击。",
      "description": "孤...睾...吗？",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing"
    },
    "sacrifice_blade": {
      "id": "sacrifice_blade",
      "name": "献祭之刃",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 30,
          "damageType": "physical",
          "staminaCost": 10,
          "selfDamage": 5
        }
      },
      "image": "献祭之刃",
      "effectDescription": "触发时：自身受到#{5}点伤害。",
      "description": "以血为祭，换取力量。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing"
    },
    "damocles_sword": {
      "id": "damocles_sword",
      "name": "达摩克利斯之剑",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n☆▣☆\n☆▣☆\n☆▣☆\n☆▣☆\n□◉□",
      "triggerTypeEffects": {
        "circle": {
          "damage": 100,
          "damageType": "physical",
          "staminaCost": 16,
          "selfDamageEqualToAttack": {
            "chancePercent": 5,
            "chancePercentPerBuff": 1,
            "buffPointType": "star",
            "buffTargetType": "weapon"
          }
        }
      },
      "selfBuffsFromAdjacent": {
        "targetType": "weapon",
        "addDamage": 20
      },
      "image": "达摩克利斯之剑",
      "effectDescription": "触发时：有${5%}概率对自身造成等同攻击伤害的伤害。\n☆位置每有一个#[武器]，攻击伤害${+20}，概率${+1%}。",
      "description": "悬在王座之上的不是威胁，是迟早落下的命运。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "sacrifice_blade",
        "solitary_sword"
      ]
    },
    "blood_rage_axe": {
      "id": "blood_rage_axe",
      "name": "血怒战斧",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉▣◉\n□▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 20,
          "damageType": "physical",
          "staminaCost": 12,
          "damageStackOnHit": 1,
          "lifeStealBelowHp": {
            "thresholdPercent": 50,
            "percent": 50
          }
        }
      },
      "lifeSteal": {
        "basePercent": 50
      },
      "image": "血怒战斧",
      "effectDescription": "击中敌人时：恢复造成伤害${50%}的生命值，若生命值低于${50%}，则为${100%}；\n被敌人攻击时：伤害${+1}（每场战斗）。",
      "description": "越痛越强，愤怒即是武器。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "axe",
      "counterDisplay": {
        "template": "+{count}",
        "color": "text-red-400"
      },
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "fury_of_desperation",
        "blood_sword"
      ]
    },
    "fury_of_desperation": {
      "id": "fury_of_desperation",
      "name": "绝境之怒",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n▣◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 18,
          "damageType": "physical",
          "staminaCost": 12,
          "critRate": 20,
          "lifeStealBelowHp": {
            "thresholdPercent": 30,
            "percent": 100
          }
        }
      },
      "image": "绝境之怒",
      "effectDescription": "生命值低于%{30%}时：恢复造成伤害${100%}的生命值。",
      "description": "绝境之中，怒火燃烧。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "axe"
    },
    "blood_pact_blade": {
      "id": "blood_pact_blade",
      "name": "血契祭刃",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 25,
          "damageType": "physical",
          "staminaCost": 12,
          "bonusPhysicalDamageFromOwnCounter": 5
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-red-400"
      },
      "incrementOwnCounterOnDamageTaken": 1,
      "image": "血契祭刃",
      "effectDescription": "受到伤害时：计数${+1}。\n触发时：附加（计数×${5}）的物理伤害。",
      "description": "以血缔契，以痛蓄锋。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "sacrifice_blade",
        "blood_contract"
      ]
    },
    "inferno_axe": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "inferno_axe",
      "name": "炼·狱",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n▣▣◉\n▣▣◉\n▣□□□",
      "triggerTypeEffects": {
        "circle": {
          "damage": 20,
          "damageType": "physical",
          "staminaCost": 12,
          "interruptChance": 30,
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 3
            }
          ],
          "damagePercentPerEnemyStatusStack": {
            "statusType": "burn",
            "percent": 1
          }
        }
      },
      "image": "炼·狱",
      "effectDescription": "击中敌人时：有${30%}概率![打断]敌人，施加!{3}层![灼烧]。\n触发时：被攻击敌人每有!{1}层![灼烧]，攻击伤害${+1%}。",
      "description": "他人地狱，自成炼狱。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "axe",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "blazing_axe",
        "fury_of_desperation"
      ]
    },
    "leviathan_axe": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "leviathan_axe",
      "name": "利维坦之斧",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n☆□☆□☆▣▣▣◉\n□☆□☆□▣▣▣◉\n□□□□□□▣\n□□□□□□▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 20,
          "damageType": "physical",
          "staminaCost": 15,
          "interruptChance": 30,
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 5
            }
          ]
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current_over_max",
        "maxCount": 1,
        "resetOnMax": true,
        "countTargetTag": "creature",
        "countBuffPointTypes": [
          "star"
        ],
        "hideCounterDisplay": true,
        "onMaxEffects": [
          {
            "type": "trigger_self_random_enemy",
            "value": 1
          }
        ]
      },
      "image": "利维坦之斧",
      "effectDescription": "击中敌人时：有${30%}概率![打断]敌人，施加!{5}层![霜冻]。\n☆位置的#[生物]触发时：攻击随机敌人。",
      "description": "你也可以是战神。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "axe",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "ice_crystal_axe",
        "frost_pendant"
      ]
    },
    "despair_blade": {
      "id": "despair_blade",
      "name": "短刀",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 8,
          "damageScaleWithLostHp": {
            "multiplier": 1,
            "max": 999999999999999
          }
        }
      },
      "image": "短刀",
      "effectDescription": "基于已损失生命值比例的伤害加成。",
      "description": "白刀子进，红刀子出。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "dagger"
    },
    "dragon_scale_dagger": {
      "id": "dragon_scale_dagger",
      "name": "龙鳞短刀",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 8,
          "applyPlayerStatusOnHit": [
            {
              "type": "thorns",
              "stacks": 3
            }
          ]
        }
      },
      "image": "龙鳞短刀",
      "effectDescription": "击中敌人时：获得${3}层![荆棘]。",
      "description": "龙鳞倒竖成刃。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "reverse_scale",
        "despair_blade"
      ]
    },
    "dragon_calamity_blade": {
      "id": "dragon_calamity_blade",
      "name": "龙灾之刃",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉□\n▣☆☆\n▣☆☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 8,
          "bonusPhysicalDamageFromPlayerStatus": {
            "statusType": "thorns",
            "includePendingStacks": true
          }
        }
      },
      "triggerBonusStatuses": [
        {
          "statusType": "thorns",
          "baseStacks": 4,
          "buffPointType": "star",
          "buffBonusPerItem": 1,
          "buffTargetType": "accessory",
          "target": "player",
          "timing": "trigger"
        }
      ],
      "image": "龙灾之刃",
      "effectDescription": "触发时：获得!{4}层![荆棘]。\n☆位置每有一个#[配饰]，额外获得!{1}层![荆棘]。\n触发时：附加等同于![荆棘]层数的物理伤害。",
      "description": "龙之灾厄。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dragon_scale_dagger",
        "dragon_claw"
      ]
    },
    "sacred_sword": {
      "id": "sacred_sword",
      "name": "圣剑",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 10,
          "armorGainPercentOfDamageDealt": 50
        }
      },
      "image": "圣剑",
      "effectDescription": "击中敌人时：获得等同于实际造成伤害${50%}的![护甲]。",
      "description": "开光之剑。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "iron_sword",
        "holy_emblem"
      ]
    },
    "profaned_sacred_sword": {
      "id": "profaned_sacred_sword",
      "name": "亵渎圣剑",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□□◉□\n☆□▣□☆\n□☆▣☆\n☆□▣□☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 20,
          "damageType": "physical",
          "staminaCost": 10,
          "selfDamageOnHit": {
            "baseDamage": 10,
            "damagePerBuff": 1,
            "buffPointType": "star",
            "buffTargetType": "accessory"
          },
          "armorGainPercentOfDamageDealt": 100
        }
      },
      "selfBuffsFromAdjacent": {
        "targetType": "accessory",
        "addDamage": 5
      },
      "image": "亵渎圣剑",
      "effectDescription": "击中敌人时：消耗#{10}点生命值，获得等同于实际造成伤害值的![护甲]。\n☆位置每有一个#[配饰]，攻击${+5}，消耗生命值${+1}。",
      "description": "亵渎神明之剑。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "sacrifice_blade",
        "sacred_sword"
      ]
    },
    "blazing_aegis_balance": {
      "id": "blazing_aegis_balance",
      "name": "破律圣裁",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□□◉□\n☆☆▣◇◇\n☆☆▣◇◇\n☆☆▣◇◇\n□□▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 10,
          "damageType": "physical",
          "staminaCost": 12,
          "bonusPhysicalDamageFromPlayerArmor": {
            "basePercent": 20,
            "percentPerBuff": 5,
            "buffPointType": "diamond",
            "buffTargetType": "defense"
          }
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "armorGainPercentOfDamageDealt": 50
        }
      },
      "image": "破律圣裁",
      "effectDescription": "☆位置的#[武器]击中敌人时：获得等同于实际造成伤害${50%}的![护甲]。\n触发时：附加当前![护甲] ${20%} 的物理伤害。◇位置每有一个#[防具]，效果提升 ${5%}。",
      "description": "律条算个啥，圣裁只问敌意。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "impact_shield",
        "sacred_sword"
      ]
    },
    "hunting_blade": {
      "id": "hunting_blade",
      "name": "追猎之刃",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 10,
          "sameTargetDamageStack": {
            "increment": 2,
            "max": 999999999999999
          }
        }
      },
      "image": "追猎之刃",
      "effectDescription": "对同一敌人连续攻击时，每次伤害!{+2}（切换目标重置）。",
      "description": "锁定目标，穷追不舍。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "slash"
    },
    "dragon_hunter_blade": {
      "id": "dragon_hunter_blade",
      "name": "猎龙之刃",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 10,
          "critRate": 20,
          "critDamageStack": {
            "increment": 1,
            "max": 999999999999999
          }
        }
      },
      "image": "猎龙之刃",
      "effectDescription": "暴击时：伤害永久!{+1}。",
      "description": "以龙牙铸成的猎刃。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "hunting_blade",
        "dragon_fang"
      ],
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "slash",
      "counterDisplay": {
        "template": "+{count}",
        "color": "text-red-400"
      }
    },
    "flame_dragon": {
      "id": "flame_dragon",
      "name": "炎龙",
      "type": "weapon",
      "rarity": "special",
      "shapePattern": "\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 10,
          "damageType": "physical",
          "staminaCost": 6,
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 3
            }
          ],
          "addDamageFromOwnPersistentCount": 1,
          "maxTriggerCount": 1
        }
      },
      "onLoopComplete": {
        "triggerSelf": {
          "triggerType": "self"
        }
      },
      "enemyStatusTickDamageStack": {
        "statusType": "burn",
        "amount": 1
      },
      "image": "炎龙",
      "effectDescription": "触发球转满一圈时：触发攻击并施加!{3}层![灼烧]。\n敌人触发![灼烧]结算时：伤害永久!{+1}。",
      "description": "🔥🐲🔥",
      "tags": [
        "creature"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "fireSalamander",
      "noShop": true,
      "noDirectObtain": true,
      "initialPersistentCount": 0,
      "counterConfig": {
        "type": "persistent",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "+{count}",
        "color": "text-orange-400"
      }
    },
    "frost_dragon": {
      "id": "frost_dragon",
      "name": "霜龙",
      "type": "weapon",
      "rarity": "special",
      "shapePattern": "\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 6,
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 3
            }
          ],
          "frostDamageOnHitMultiplier": 2,
          "maxTriggerCount": 1
        }
      },
      "onLoopComplete": {
        "triggerSelf": {
          "triggerType": "self"
        }
      },
      "image": "霜龙",
      "effectDescription": "触发球转满一圈时：触发攻击并施加!{3}层![霜冻]。\n攻击造成的![霜冻]效果增益翻倍。",
      "description": "🧊🐲🧊",
      "tags": [
        "creature"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "iceMagic",
      "noShop": true,
      "noDirectObtain": true
    },
    "decay_dragon": {
      "id": "decay_dragon",
      "name": "腐龙",
      "type": "weapon",
      "rarity": "special",
      "shapePattern": "\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 6,
          "applyEnemyStatus": [
            {
              "type": "poison",
              "stacks": 3
            }
          ],
          "addDamageFromOwnPersistentCount": 1,
          "maxTriggerCount": 1
        }
      },
      "onLoopComplete": {
        "triggerSelf": {
          "triggerType": "self"
        }
      },
      "enemyStatusTickDamageStack": {
        "statusType": "poison",
        "amount": 1
      },
      "image": "腐龙",
      "effectDescription": "触发球转满一圈时：触发攻击并施加!{3}层![中毒]。\n敌人触发![中毒]结算时：伤害永久!{+1}。",
      "description": "💀🐲💀",
      "tags": [
        "creature",
        "poison"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "spider",
      "noShop": true,
      "noDirectObtain": true,
      "initialPersistentCount": 0,
      "counterConfig": {
        "type": "persistent",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "+{count}",
        "color": "text-lime-400"
      }
    },
    "frenzy_blade": {
      "id": "frenzy_blade",
      "name": "狂刃",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 10,
          "damageScaleWithLostHp": {
            "multiplier": 1,
            "max": 999999999999999
          },
          "applyPlayerStatus": [
            {
              "type": "frenzy",
              "stacks": 2
            }
          ]
        }
      },
      "image": "狂刃",
      "effectDescription": "触发时：获得${2}层![狂热]。\n给予已损失生命值比例的伤害加成。",
      "description": "敌人血越少，打得越痛。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "despair_blade",
        "frenzy_emblem"
      ]
    },
    "four_aspect_gyro": {
      "id": "four_aspect_gyro",
      "name": "四象陀螺",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n□◉□\n◆▣◆\n□◉□",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "magic",
          "manaCost": 1
        },
        "diamond": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 6
        }
      },
      "image": "四象陀螺",
      "effectDescription": "▲触发：消耗${1}层![魔力]，造成#{8}点魔法伤害。\n◆触发：造成#{6}点物理伤害。",
      "description": "旋转之间，四象轮回。",
      "tags": [
        "magic"
      ],
      "triggerAnimation": "spin"
    },
    "goldswallow_disc": {
      "id": "goldswallow_disc",
      "name": "噬金弹",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□◉\n◉▣◉\n□◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 5,
          "payGoldToIncrementOwnCounterOnTrigger": {
            "goldCost": 10,
            "increment": 1
          },
          "addDamageFromOwnPersistentCount": 1
        }
      },
      "initialPersistentCount": 0,
      "counterConfig": {
        "type": "persistent",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "+{count}",
        "color": "text-red-400"
      },
      "image": "噬金弹",
      "effectDescription": "触发时：消耗!{10}金币，伤害永久!{+1}。",
      "description": "投币加攻击。",
      "tags": [
        "ranged",
        "projectile"
      ],
      "triggerAnimation": "spin",
      "triggerSoundEffect": "goldDart",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "four_aspect_gyro",
        "gold_dart"
      ],
      "resetPersistentCountOnMirrorCopy": true
    },
    "blazing_arrow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "blazing_arrow",
      "name": "炽焰箭",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "▣▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 18,
          "damageType": "physical",
          "staminaCost": 7,
          "triggerSource": [
            "medium"
          ],
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 3
            }
          ]
        }
      },
      "image": "炽焰箭",
      "effectDescription": "无法被触发球触发。\n击中敌人时：施加!{3}层![灼烧]。",
      "description": "一箭点火。",
      "tags": [
        "ranged",
        "projectile"
      ],
      "triggerSoundEffect": "arrow",
      "recipe": [
        "feather_arrow",
        "embers"
      ],
      "noShop": true,
      "noDirectObtain": true
    },
    "frost_arrow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "frost_arrow",
      "name": "寒冰箭",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "▣▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 18,
          "damageType": "magic",
          "staminaCost": 7,
          "triggerSource": [
            "medium"
          ],
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 2
            }
          ]
        }
      },
      "image": "寒冰箭",
      "effectDescription": "无法被触发球触发。\n击中敌人时：施加!{2}层![霜冻]。",
      "description": "一箭冰封。",
      "tags": [
        "ranged",
        "projectile"
      ],
      "triggerSoundEffect": "arrow",
      "recipe": [
        "feather_arrow",
        "frost_emblem"
      ],
      "noShop": true,
      "noDirectObtain": true
    },
    "poison_arrow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "poison_arrow",
      "name": "毒箭",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "▣▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 7,
          "triggerSource": [
            "medium"
          ],
          "applyEnemyStatus": [
            {
              "type": "poison",
              "stacks": 3
            }
          ]
        }
      },
      "image": "毒箭",
      "effectDescription": "无法被触发球触发。\n击中敌人时：施加!{3}层![中毒]。",
      "description": "箭尖淬毒，一箭封喉。",
      "tags": [
        "ranged",
        "projectile",
        "poison"
      ],
      "triggerSoundEffect": "arrow",
      "recipe": [
        "feather_arrow",
        "poison_fang"
      ],
      "noShop": true,
      "noDirectObtain": true
    },
    "woundbreaker_arrow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "woundbreaker_arrow",
      "name": "破伤箭",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "▣▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 18,
          "damageType": "physical",
          "staminaCost": 7,
          "triggerSource": [
            "medium"
          ],
          "applyEnemyStatus": [
            {
              "type": "heal_block",
              "stacks": 3
            }
          ]
        }
      },
      "image": "破伤箭",
      "effectDescription": "无法被触发球触发。\n击中敌人时：施加!{3}层![禁疗]。",
      "description": "只是箭头生锈了而已。",
      "tags": [
        "ranged",
        "projectile"
      ],
      "triggerSoundEffect": "arrow",
      "recipe": [
        "feather_arrow",
        "heal_block_emblem"
      ],
      "noShop": true,
      "noDirectObtain": true
    },
    "curtain_call_arrow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "curtain_call_arrow",
      "name": "谢幕之箭",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n☆□\n□☆▣▣▣\n☆□\n",
      "triggerTypeEffects": {
        "self": {
          "damage": 14,
          "damageType": "physical",
          "staminaCost": 7,
          "triggerSource": [
            "medium"
          ],
          "applyEnemyStatus": [
            {
              "type": "poison",
              "stacks": 2
            },
            {
              "type": "burn",
              "stacks": 2
            },
            {
              "type": "frost",
              "stacks": 2
            },
            {
              "type": "slow",
              "stacks": 2
            },
            {
              "type": "vulnerable",
              "stacks": 2
            },
            {
              "type": "heal_block",
              "stacks": 2
            },
            {
              "type": "weak",
              "stacks": 2
            }
          ],
          "extraEnemyStatusStacksPerBuff": {
            "buffPointType": "star",
            "buffTargetType": "accessory",
            "stacksPerItem": 1
          }
        }
      },
      "image": "谢幕之箭",
      "effectDescription": "无法被触发球触发。\n击中敌人时：施加!{2}层![中毒]、![灼烧]、![霜冻]、![凝滞]、![易伤]、![禁疗]和![虚弱]。\n☆位置每有一个#[配饰]，层数额外增加!{1}。",
      "description": "华丽谢幕。",
      "tags": [
        "ranged",
        "projectile",
        "poison"
      ],
      "triggerSoundEffect": "arrow",
      "recipe": [
        "poison_arrow",
        "woundbreaker_arrow",
        "balance_fang"
      ],
      "noShop": true,
      "noDirectObtain": true
    },
    "gale_staff": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "gale_staff",
      "name": "疾风法杖",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 28,
          "damageType": "magic",
          "manaCost": 2,
          "staminaCost": 0,
          "applyPlayerStatus": [
            {
              "type": "vitality",
              "stacks": 3
            }
          ]
        }
      },
      "image": "疾风法杖",
      "effectDescription": "触发时：获得${3}层![活力]。",
      "description": "风起云涌。",
      "tags": [
        "ranged",
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "apprentice_staff",
        "wind_emblem"
      ]
    },
    "elemental_staff": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "elemental_staff",
      "name": "元素法杖",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 25,
          "damageType": "magic",
          "manaCost": 1,
          "staminaCost": 0,
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 2
            },
            {
              "type": "burn",
              "stacks": 2
            }
          ]
        }
      },
      "image": "元素法杖",
      "effectDescription": "击中敌人时：施加!{2}层![霜冻]和!{2}层![灼烧]。",
      "description": "冰与火的交织，元素的极致。",
      "tags": [
        "ranged",
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "apprentice_staff",
        "frost_emblem",
        "embers"
      ]
    },
    "finality_staff": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "finality_staff",
      "name": "终焉之杖",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□◉\n☆▣☆\n☆▣☆\n☆▣☆\n◇▣◇\n□◇",
      "triggerTypeEffects": {
        "circle": {
          "damage": 40,
          "damageType": "magic",
          "manaCost": 2,
          "staminaCost": 0,
          "triggerEnemyFrostTick": true,
          "triggerEnemyBurnTick": true,
          "extraStatusTickCountPerBuff": {
            "buffPointType": "diamond",
            "buffTargetType": "accessory",
            "countPerItem": 1,
            "statuses": [
              "frost",
              "burn"
            ]
          }
        }
      },
      "triggerBonusStatuses": [
        {
          "statusType": "burn",
          "baseStacks": 20,
          "buffPointType": "star",
          "buffBonusPerItem": 5,
          "buffTargetType": "defense",
          "target": "enemy",
          "timing": "trigger"
        },
        {
          "statusType": "frost",
          "baseStacks": 20,
          "buffPointType": "star",
          "buffBonusPerItem": 5,
          "buffTargetType": "defense",
          "target": "enemy",
          "timing": "trigger"
        }
      ],
      "image": "终焉之杖",
      "effectDescription": "触发时：施加!{20}层![灼烧]和!{20}层![霜冻]，并触发敌人![霜冻]和![灼烧]结算。\n☆位置每有一个#[防具]，两种状态分别额外+!{5}层。\n◇位置每有一个#[配饰]，额外+!{1}次结算。",
      "description": "寒焰在杖尖彼此吞噬，像是将万物归于终局的前兆。",
      "tags": [
        "ranged",
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "elemental_staff",
        "frost_sprite",
        "baby_fire_dragon"
      ]
    },
    "mana_burst_staff": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "mana_burst_staff",
      "name": "爆魔法杖",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 0,
          "damageType": "magic",
          "manaBlast": {
            "threshold": 10,
            "damagePerStack": 10,
            "lowManaGain": 2
          }
        }
      },
      "image": "爆魔法杖",
      "effectDescription": "触发时：![魔力]<#{10}时，获得${2}层![魔力]；\n![魔力]≥#{10}时，消耗全部![魔力]，造成魔力层数×#{10}的魔法伤害。",
      "description": "蓄力...蓄力...轰！",
      "tags": [
        "ranged",
        "magic"
      ]
    },
    "skyfall_wand": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "skyfall_wand",
      "name": "天瀑魔杖",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□◉\n☆▣\n☆▣\n☆▣\n☆▣\n☆□\n☆□\n☆□\n☆□",
      "triggerTypeEffects": {
        "circle": {
          "damageType": "magic",
          "staminaCost": 0,
          "manaCascade": {
            "manaGain": 5,
            "damagePerManaBase": 10
          }
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countBuffPointTriggers": false,
        "initialCountFromBuffTargets": true,
        "onMaxEffects": []
      },
      "counterFromBuffTargets": {
        "buffPointType": "star",
        "targetTag": "magic",
        "countPerItem": 1
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "magic",
          "manaGainPercentOfDamageDealt": 20
        }
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-sky-300"
      },
      "image": "天瀑魔杖",
      "effectDescription": "☆位置每有一个$[魔法]物品：起始计数${+1}。\n☆位置的$[魔法]#[武器]触发时：获得等同于实际造成伤害值%{20%}的![魔力]。\n触发时：获得（#{5}×起始计数）层![魔力]，计数${-1}。若计数为${0}，消耗全部![魔力]，造成魔力层数×（#{10}+起始计数）的魔法伤害，计数恢复为起始计数。",
      "description": "终结技·天瀑",
      "tags": [
        "magic",
        "ranged"
      ],
      "triggerSoundEffect": "magic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "mana_burst_staff",
        "mana_plunder_wand"
      ]
    },
    "quenched_dagger": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "quenched_dagger",
      "name": "淬火匕首",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 8,
          "critRate": 10,
          "critRateMultiplierOnEnemyStatus": {
            "statusType": "burn",
            "multiplier": 10
          }
        }
      },
      "image": "淬火匕首",
      "effectDescription": "攻击![灼烧]状态敌人时：必定暴击。",
      "description": "见火则狂。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dagger",
        "torch"
      ]
    },
    "ordained_death": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "ordained_death",
      "name": "命定之死",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉\n▣▣\n☆▣\n☆\n☆\n☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 16,
          "damageType": "physical",
          "staminaCost": 8,
          "damageByEnemyCurrentHpPercentOnHit": 6
        }
      },
      "selfBuffsFromAdjacent": {
        "targetType": "accessory",
        "addDamageByEnemyCurrentHpPercentOnHit": 1
      },
      "image": "命定之死",
      "effectDescription": "攻击时：附加敌人${6%}当前生命值的物理伤害。\n☆位置每有一个#[配饰]，额外+${1%}。",
      "description": "匕锋划开的不是皮肉，而是早已写好的终局。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "shadow_dagger",
        "quenched_dagger"
      ]
    },
    "torch": {
      "id": "torch",
      "name": "火把",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 6,
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 2
            }
          ]
        }
      },
      "image": "火把",
      "effectDescription": "击中敌人时：施加!{2}层![灼烧]。",
      "description": "照亮前路，也能烧伤敌人。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "torch"
    },
    "moonlight_sword": {
      "id": "moonlight_sword",
      "name": "月光剑",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n□◉□\n☆▣☆\n☆▣☆\n☆▣☆\n□▣□",
      "triggerTypeEffects": {
        "circle": {
          "damage": 30,
          "damageType": "magic",
          "manaCost": 1,
          "staminaCost": 12
        }
      },
      "selfBuffsFromAdjacent": {
        "targetTag": "magic",
        "addDamage": 5
      },
      "image": "月光剑",
      "effectDescription": "☆位置每有一个$[魔法]物品，伤害增加${5}。",
      "description": "月光大剑，是谁的思念。",
      "tags": [
        "melee",
        "magic"
      ],
      "triggerAnimation": "swing"
    },
    "moonfall_greatblade": {
      "id": "moonfall_greatblade",
      "name": "月陨巨刃",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 50,
          "damageType": "magic",
          "staminaCost": 15,
          "manaCost": 5,
          "minPlayerStatusStacksToTrigger": {
            "statusType": "strength",
            "stacks": 5
          },
          "bonusMagicDamageFromMana": true,
          "bonusMagicDamageFromManaTriggerSource": [
            "ball"
          ]
        }
      },
      "image": "月陨巨刃",
      "effectDescription": "![强力]小于!{5}层时：无法触发。\n由触发球触发时：攻击附加等同![魔力]层数的魔法伤害。",
      "description": "月华坠入厚重剑脊，斩落一片冷辉。",
      "tags": [
        "melee",
        "magic"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "heavySword",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "moonlight_sword",
        "heavy_greatsword"
      ]
    },
    "rotbloom_greatblade": {
      "id": "rotbloom_greatblade",
      "name": "腐华巨刃",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉\n▣\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 40,
          "damageType": "poison",
          "staminaCost": 15,
          "minPlayerStatusStacksToTrigger": {
            "statusType": "strength",
            "stacks": 5
          },
          "damagePercentPerEnemyStatusStack": {
            "statusType": "poison",
            "percent": 2
          }
        }
      },
      "image": "腐华巨刃",
      "effectDescription": "![强力]小于!{5}层时：无法触发。\n敌人每有!{1}层![中毒]，攻击伤害增加${2%}。",
      "description": "蔷薇在刃脊上腐化为华，挥斩时毒雾随锋绽开。",
      "tags": [
        "poison",
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "heavySword",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "heavy_greatsword",
        "poison_mist_rose"
      ]
    },
    "time_slit_blade": {
      "id": "time_slit_blade",
      "name": "时隙短刃",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□◉\n☆▣☆\n☆▣☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 10,
          "damageType": "physical",
          "staminaCost": 8
        }
      },
      "timeDamageAccumulator": {
        "incrementPerSecond": 2,
        "tickInterval": 1,
        "resetOnTrigger": false,
        "intervalReductionPerBuff": {
          "buffPointType": "star",
          "targetType": "accessory",
          "secondsPerItem": 0.1,
          "minInterval": 0.1
        }
      },
      "counterDisplay": {
        "template": "+{count}",
        "color": "text-amber-400"
      },
      "image": "时隙短刃",
      "effectDescription": "每隔#{1}秒：攻击伤害${+2}。\n☆位置每有一个#[配饰]，间隔降低#{0.1}秒。",
      "description": "时间不多咯。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing"
    },
    "greed_blade": {
      "id": "greed_blade",
      "name": "贪欲之刃",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 5,
          "damageType": "physical",
          "staminaCost": 8,
          "critRate": 20,
          "goldAsCritDamage": true
        }
      },
      "image": "贪欲之刃",
      "effectDescription": "暴击伤害加成等同于当前金币数。",
      "description": "财富即力量。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "despair_blade",
        "lucky_coin"
      ]
    },
    "poison_spider": {
      "id": "poison_spider",
      "name": "毒蛛",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n▣▣\n◉◉",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "applyEnemyStatus": [
            {
              "type": "poison",
              "stacks": 2
            }
          ],
          "triggerEnemyPoisonTick": true
        }
      },
      "image": "毒蛛",
      "effectDescription": "触发时：施加${2}层![中毒]，触发敌人![中毒]结算。",
      "description": "八条腿都有毒。",
      "tags": [
        "poison",
        "creature"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "spider"
    },
    "plague_cocoon": {
      "id": "plague_cocoon",
      "name": "毒瘟之茧",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n□□◉\n□□▣\n□□▣\n☆☆☆☆☆",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 8,
          "applyAllEnemiesStatus": [
            {
              "type": "poison",
              "stacks": 3
            }
          ],
          "triggerEnemyPoisonTick": true,
          "extraAllEnemiesStatusStacksPerBuff": {
            "buffPointType": "star",
            "buffTargetType": "weapon",
            "statusType": "poison",
            "stacksPerItem": 1
          }
        }
      },
      "image": "毒瘟之茧",
      "effectDescription": "触发时：施加给全体敌人!{3}层![中毒]，触发敌人![中毒]结算。\n☆位置每有一个#[武器]，额外施加!{1}层![中毒]。",
      "description": "薄膜里鼓动着一场尚未爆发的瘟疫。",
      "tags": [
        "poison",
        "creature"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "spider",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "corruption_seed",
        "poison_spider"
      ]
    },
    "blazing_twin_swords": {
      "id": "blazing_twin_swords",
      "name": "赤炎双剑",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n◉◉\n▣▣\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "critRate": 10,
          "staminaCost": 10,
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 3
            }
          ],
          "statusDoubleOnCrit": true
        }
      },
      "image": "赤炎双剑",
      "effectDescription": "击中敌人时：施加!{3}层![灼烧]（暴击时施加双倍）。",
      "description": "双剑交叉，烈焰吞噬一切。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "flame_sword",
        "flame_sword"
      ]
    },
    "gold_dart": {
      "id": "gold_dart",
      "name": "金钱镖",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 5,
          "damageType": "physical",
          "staminaCost": 5,
          "critRate": 100,
          "goldCostOnTrigger": 1
        }
      },
      "image": "金钱镖",
      "effectDescription": "触发时：消耗!{1}金币。",
      "description": "以金换命，每一镖都价值连城。",
      "tags": [
        "ranged",
        "projectile",
        "hidden_weapon"
      ],
      "triggerAnimation": "spin",
      "triggerSoundEffect": "goldDart"
    },
    "explosive_arrow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "explosive_arrow",
      "name": "爆裂箭",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "▣▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 20,
          "damageType": "physical",
          "staminaCost": 7,
          "triggerSource": [
            "medium"
          ],
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 4
            }
          ],
          "triggerEnemyBurnTick": true
        }
      },
      "image": "爆裂箭",
      "effectDescription": "无法被触发球触发。\n击中敌人时：施加!{4}层![灼烧]，触发敌人![灼烧]结算。",
      "description": "箭矢爆裂，烈焰焚天。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "blazing_arrow",
        "torch"
      ],
      "tags": [
        "ranged",
        "projectile"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "arrow"
    },
    "daybreak_arrow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "daybreak_arrow",
      "name": "破晓之箭",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "▣▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 18,
          "damageType": "magic",
          "staminaCost": 7,
          "triggerSource": [
            "medium"
          ],
          "incrementOwnCounterOnTrigger": 1,
          "applyEnemyStatusFromOwnCounter": [
            {
              "type": "burn",
              "multiplier": 1
            },
            {
              "type": "frost",
              "multiplier": 1
            }
          ],
          "triggerEnemyBurnTick": true
        }
      },
      "image": "破晓之箭",
      "effectDescription": "无法被触发球触发。\n触发时：计数${+1}，施加等同于计数的![灼烧]和![霜冻]，触发敌人![灼烧]结算。",
      "description": "霜与焰在黎明前同一刻破空。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "frost_arrow",
        "explosive_arrow"
      ],
      "tags": [
        "ranged",
        "projectile"
      ],
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-orange-300"
      },
      "triggerAnimation": "swing",
      "triggerSoundEffect": "arrow"
    },
    "dragon_hunter_arrow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "dragon_hunter_arrow",
      "name": "猎龙箭",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "▣▣▣",
      "triggerTypeEffects": {
        "self": {
          "damage": 14,
          "damageType": "physical",
          "staminaCost": 6,
          "critRate": 20,
          "critDamageBonusStack": {
            "increment": 1,
            "max": 999999999999999
          },
          "triggerSource": [
            "medium"
          ]
        }
      },
      "image": "猎龙箭",
      "effectDescription": "无法被触发球触发。\n暴击时：暴击伤害加成永久!{+1%}。",
      "description": "以龙牙铸就的箭矢，愈击愈烈。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "feather_arrow",
        "dragon_fang"
      ],
      "tags": [
        "ranged",
        "projectile"
      ],
      "counterDisplay": {
        "template": "+{count}",
        "color": "text-red-400"
      },
      "triggerSoundEffect": "arrow"
    },
    "lancet": {
      "id": "lancet",
      "name": "柳叶刀",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 6,
          "critRate": 100
        }
      },
      "image": "柳叶刀",
      "description": "刀薄如柳叶，一击必中要害。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "four_leaf_clover",
        "despair_blade"
      ]
    },
    "frost_blade": {
      "id": "frost_blade",
      "name": "霜刃",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n□◉\n☆▣☆\n☆▣☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 8
        }
      },
      "triggerBonusStatuses": [
        {
          "statusType": "frost",
          "baseStacks": 3,
          "buffPointType": "star",
          "buffBonusPerItem": 1,
          "buffTargetTag": "magic",
          "target": "enemy"
        }
      ],
      "image": "霜刃",
      "effectDescription": "击中敌人时：施加!{3}层![霜冻]。\n☆位置每有一个$[魔法]物品，层数增加${1}。",
      "description": "寒霜凝于刃上，斩之即冻。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "despair_blade",
        "frost_emblem"
      ]
    },
    "snowball": {
      "id": "snowball",
      "name": "雪球",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 0,
          "damageType": "physical",
          "staminaCost": 5,
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 2
            }
          ]
        }
      },
      "image": "雪球",
      "effectDescription": "击中敌人时：施加!{2}层![霜冻]。",
      "description": "打雪仗专用。",
      "tags": [
        "ranged",
        "projectile"
      ],
      "triggerSoundEffect": "snowball"
    },
    "frost_greatsword": {
      "id": "frost_greatsword",
      "name": "冰霜巨剑",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 15,
          "damageType": "physical",
          "staminaCost": 12,
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 3
            }
          ]
        }
      },
      "image": "冰霜巨剑",
      "effectDescription": "击中敌人时：施加!{3}层![霜冻]。",
      "description": "巨剑裹霜，一击冰封。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "iron_sword",
        "snowball",
        "snowball"
      ]
    },
    "metronome": {
      "id": "metronome",
      "name": "节拍器",
      "type": "weapon",
      "rarity": "common",
      "shapePattern": "\n□□☆\n□□◉\n☆◉▣◉☆\n□□◉\n□□☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 0,
          "damageType": "physical",
          "staminaCost": 0,
          "selfRepeatPerBuff": {
            "buffTargetType": "medium"
          }
        }
      },
      "image": "节拍器",
      "effectDescription": "☆位置每有一个#[媒介]，额外触发${1}次。",
      "description": "嘀…嘀…嘀…",
      "tags": [],
      "triggerSoundEffect": "beat"
    },
    "wind_shuriken": {
      "id": "wind_shuriken",
      "name": "风魔螺旋镖",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n□□◉□\n□□▣□\n◉▣▣▣◉\n□□▣□\n□□◉□",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 12,
          "critRate": 25,
          "damageAllEnemies": true
        }
      },
      "image": "风魔螺旋镖",
      "effectDescription": "攻击全体敌人。",
      "description": "狂风裹挟利刃，无人能逃。",
      "tags": [
        "ranged",
        "projectile",
        "hidden_weapon"
      ],
      "triggerAnimation": "spin",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "throwing_dart",
        "throwing_dart",
        "dragon_fang"
      ]
    },
    "flame_dart": {
      "id": "flame_dart",
      "name": "灼热飞镖",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 6,
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 2
            }
          ]
        }
      },
      "image": "灼热飞镖",
      "effectDescription": "击中敌人时：施加!{2}层![灼烧]。",
      "description": "烈火锻造的飞镖，触之即燃。",
      "tags": [
        "ranged",
        "projectile",
        "hidden_weapon"
      ],
      "triggerAnimation": "spin",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "throwing_dart",
        "torch"
      ]
    },
    "frost_dart": {
      "id": "frost_dart",
      "name": "冰霜飞镖",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 6,
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 2
            }
          ]
        }
      },
      "image": "冰霜飞镖",
      "effectDescription": "击中敌人时：施加!{2}层![霜冻]。",
      "description": "寒气凝结的飞镖，冰封万物。",
      "tags": [
        "ranged",
        "projectile",
        "hidden_weapon"
      ],
      "triggerAnimation": "spin",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "throwing_dart",
        "snowball"
      ]
    },
    "frostflame_wheel": {
      "id": "frostflame_wheel",
      "name": "霜烬飞轮",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 2,
          "damageType": "physical",
          "staminaCost": 4,
          "triggerEnemyFrostTick": true,
          "triggerEnemyBurnTick": true
        }
      },
      "image": "霜烬飞轮",
      "effectDescription": "触发时：触发敌人![霜冻]和![灼烧]结算。",
      "description": "寒焰缠在轮刃上，一擦而过便催动冰裂与余烬。",
      "tags": [
        "ranged",
        "projectile"
      ],
      "triggerAnimation": "spin"
    },
    "frostfire_starwheel": {
      "id": "frostfire_starwheel",
      "name": "霜火星轮",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□□◆□\n◆▣▣\n□▣▣◉\n□◉□",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 8,
          "applyAllEnemiesStatus": [
            {
              "type": "burn",
              "stacks": 3
            }
          ],
          "incrementOwnCounterAfterStatusOnTrigger": 1
        },
        "diamond": {
          "staminaCost": 8,
          "applyAllEnemiesStatus": [
            {
              "type": "frost",
              "stacks": 3
            }
          ],
          "incrementOwnCounterAfterStatusOnTrigger": 1
        }
      },
      "image": "霜火星轮",
      "effectDescription": "▲触发：施加全体敌人!{3}层![灼烧]。\n◆触发：施加全体敌人!{3}层![霜冻]。\n触发时：计数${+1}。\n计数满${10}时：触发全体敌人![霜冻]和![灼烧]结算，计数清空。",
      "description": "飞轮裂成寒星与烬火，两股轨迹在命中时交汇。",
      "tags": [
        "ranged",
        "projectile",
        "hidden_weapon"
      ],
      "triggerAnimation": "spin",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "flame_dart",
        "frost_dart",
        "frostflame_wheel"
      ],
      "counterConfig": {
        "type": "battle",
        "displayMode": "current_over_max",
        "maxCount": 10,
        "resetOnMax": true,
        "onMaxEffects": [
          {
            "type": "trigger_all_enemies_status_tick",
            "value": 1,
            "statusTypes": [
              "frost",
              "burn"
            ]
          }
        ]
      }
    },
    "frost_orb": {
      "id": "frost_orb",
      "name": "冰魄弹",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 10,
          "damageType": "magic",
          "manaCost": 1,
          "staminaCost": 6,
          "interruptChance": 30,
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 2
            }
          ]
        }
      },
      "image": "冰魄弹",
      "effectDescription": "击中敌人时：施加!{2}层![霜冻]，有${30%}概率![打断]敌人。",
      "description": "以魔力凝结的寒冰弹，触者冰封。",
      "tags": [
        "ranged",
        "projectile",
        "magic"
      ],
      "triggerSoundEffect": "iceMagic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "snowball",
        "magic_crystal_core"
      ]
    },
    "frost_dagger": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "frost_dagger",
      "name": "冰刺",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 8,
          "critRate": 10,
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 1
            }
          ],
          "critDamagePerEnemyFrostStack": 5
        }
      },
      "image": "冰刺",
      "effectDescription": "击中敌人时：施加!{1}层![霜冻]。\n暴击伤害根据敌人![霜冻]层数增加（每层${+5%}）。",
      "description": "冰锥穿心，霜越深越痛。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dagger",
        "snowball"
      ]
    },
    "gale_dagger": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "gale_dagger",
      "name": "疾风匕首",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 5,
          "critRate": 15,
          "restoreStaminaOnCrit": 8
        }
      },
      "image": "疾风匕首",
      "effectDescription": "暴击时：恢复!{8}耐力。",
      "description": "风注入刃锋，快如闪电。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dagger",
        "wind_crystal"
      ]
    },
    "gale_dart": {
      "id": "gale_dart",
      "name": "疾风飞镖",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 8,
          "damageType": "physical",
          "staminaCost": 3,
          "applyPlayerStatus": [
            {
              "type": "vitality",
              "stacks": 1
            }
          ]
        }
      },
      "image": "疾风飞镖",
      "effectDescription": "触发时：获得!{1}层![活力]。",
      "description": "裹挟风之力的飞镖，越掷越有劲。",
      "tags": [
        "ranged",
        "projectile",
        "hidden_weapon"
      ],
      "triggerAnimation": "spin",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "throwing_dart",
        "wind_crystal"
      ]
    },
    "boomerang": {
      "id": "boomerang",
      "name": "回旋镖",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n□◉\n☆▣\n☆▣▣◉\n☆☆☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 14,
          "damageType": "physical",
          "staminaCost": 8,
          "applyPlayerStatusOnHit": [
            {
              "type": "vitality",
              "stacks": 1
            }
          ],
          "incrementOwnCounterOnTrigger": 1,
          "incrementOwnCounterOnTriggerSources": [
            "ball"
          ],
          "extraTriggerChanceFromOwnCounter": {
            "baseChancePercent": 10,
            "chancePercentPerStarAccessory": 5,
            "buffPointType": "star"
          }
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-cyan-300"
      },
      "image": "回旋镖",
      "effectDescription": "由触发球触发时：计数${+1}。\n触发时：有${10%}概率额外触发等同于计数的次数，☆位置每有一个#[配饰]额外${+5%}。\n击中敌人时：获得!{1}层![活力]。",
      "description": "掷出便归，愈掷愈烈。",
      "tags": [
        "ranged",
        "projectile"
      ],
      "triggerAnimation": "spin",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "gale_dart",
        "wind_emblem"
      ]
    },
    "storm_blade": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "storm_blade",
      "name": "风暴之刃",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n□□□◉\n☆☆☆▣☆☆☆\n□□□▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 3,
          "critRate": 20,
          "applyPlayerStatus": [
            {
              "type": "vitality",
              "stacks": 2
            }
          ]
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "noStaminaCost": true
        }
      },
      "image": "风暴之刃",
      "effectDescription": "触发时：获得!{2}层![活力]。\n☆位置的#[武器]触发时：不消耗耐力。",
      "description": "风暴凝聚于刃尖，斩出无尽之风。",
      "tags": [
        "melee",
        "hidden_weapon"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "gale_dagger",
        "swift_boots"
      ]
    },
    "frenzy_sword": {
      "id": "frenzy_sword",
      "name": "狂热之剑",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 12,
          "damageType": "physical",
          "staminaCost": 8,
          "applyPlayerStatus": [
            {
              "type": "frenzy",
              "stacks": 2
            }
          ],
          "damagePercentPerFrenzyStack": {
            "percent": 10,
            "maxPercent": 100
          }
        }
      },
      "image": "狂热之剑",
      "effectDescription": "触发时：获得!{2}层![狂热]。\n每层![狂热]伤害增加${10%}（最高${100%}）。",
      "description": "每一击都让热血沸腾。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "iron_sword",
        "frenzy_gem"
      ]
    },
    "fury_dart": {
      "id": "fury_dart",
      "name": "狂怒飞镖",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 3,
          "applyPlayerStatus": [
            {
              "type": "frenzy",
              "stacks": 2
            }
          ]
        }
      },
      "image": "狂怒飞镖",
      "effectDescription": "触发时：获得!{2}层![狂热]。",
      "description": "投出的不只是飞镖，还有怒火。",
      "tags": [
        "ranged",
        "projectile",
        "hidden_weapon"
      ],
      "triggerAnimation": "spin",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "throwing_dart",
        "frenzy_gem"
      ]
    },
    "bloodfrenzy_blade": {
      "id": "bloodfrenzy_blade",
      "name": "暴君",
      "type": "weapon",
      "rarity": "legendary",
      "shapePattern": "\n☆◉☆\n☆▣☆\n☆▣☆\n☆▣☆",
      "triggerTypeEffects": {
        "circle": {
          "damage": 14,
          "damageType": "physical",
          "staminaCost": 10,
          "extraTriggerPerPlayerStatusStacks": {
            "statusType": "frenzy",
            "stacksPerTrigger": 10,
            "suppressPlayerStatusTypes": [
              "frenzy"
            ]
          },
          "maxTriggerCount": 10
        }
      },
      "triggerBonusStatuses": [
        {
          "statusType": "frenzy",
          "baseStacks": 2,
          "buffPointType": "star",
          "buffBonusPerItem": 1,
          "buffTargetType": "weapon",
          "target": "player",
          "timing": "trigger"
        }
      ],
      "image": "嗜血狂刃",
      "effectDescription": "触发时：获得!{2}层![狂热]。\n☆位置每有一个#[武器]，额外获得!{1}层![狂热]。\n每有!{10}层![狂热]，额外触发${1}次，最多触发!{10}次（额外触发不会获得![狂热]）。",
      "description": "以狂热加冕，以暴力统御。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "frenzy_sword",
        "frenzy_blade"
      ]
    },
    "knuckle_duster": {
      "id": "knuckle_duster",
      "name": "指虎",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 5,
          "damageType": "physical",
          "staminaCost": 4,
          "applyEnemyStatus": [
            {
              "type": "vulnerable",
              "stacks": 1
            }
          ]
        }
      },
      "image": "指虎",
      "effectDescription": "击中敌人时：施加!{1}层![易伤]。",
      "description": "套在指间的铁环，拳拳到肉。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "knuckle"
    },
    "arcane_knuckle_duster": {
      "id": "arcane_knuckle_duster",
      "name": "奥术指虎",
      "type": "weapon",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "bonusMagicDamage": 6,
          "manaCost": 1,
          "staminaCost": 4
        }
      },
      "image": "奥术指虎",
      "effectDescription": "触发时：消耗!{1}层![魔力]，造成#{6}点物理伤害和#{6}点魔法伤害。",
      "description": "晶核嵌入拳骨，一击双响。",
      "tags": [
        "melee",
        "magic"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "knuckle",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "magic_crystal_core",
        "knuckle_duster"
      ]
    },
    "golden_knuckle_duster": {
      "id": "golden_knuckle_duster",
      "name": "黄金指虎",
      "type": "weapon",
      "rarity": "special",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 5,
          "damageType": "physical",
          "staminaCost": 4,
          "applyEnemyStatus": [
            {
              "type": "vulnerable",
              "stacks": 1
            }
          ],
          "goldGainOnHit": 1
        }
      },
      "image": "黄金指虎",
      "effectDescription": "击中敌人时：施加!{1}层![易伤]，获得!{1}金币。",
      "description": "镀金的指虎，打人还能赚钱。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true
    },
    "venom_knuckle_duster": {
      "id": "venom_knuckle_duster",
      "name": "蛇蝎指虎",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 5,
          "applyEnemyStatus": [
            {
              "type": "poison",
              "stacks": 3
            }
          ],
          "applyPlayerStatus": [
            {
              "type": "poison",
              "stacks": 1
            }
          ],
          "damageStackOnPlayerPoisonDamage": 1
        }
      },
      "image": "蛇蝎指虎",
      "effectDescription": "触发时：施加!{3}层![中毒]，自身获得!{1}层![中毒]。\n受到![中毒]伤害时：攻击增加等同于伤害值。",
      "description": "每一拳都带着回咬的毒。",
      "tags": [
        "melee",
        "poison"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "knuckle",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "knuckle_duster",
        "serpent_ring"
      ]
    },
    "ice_knuckle_duster": {
      "id": "ice_knuckle_duster",
      "name": "碎冰指虎",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "damage": 6,
          "damageType": "physical",
          "staminaCost": 5,
          "applyEnemyStatus": [
            {
              "type": "vulnerable",
              "stacks": 1
            },
            {
              "type": "frost",
              "stacks": 2
            }
          ],
          "preventFrostDecayOnHit": true
        }
      },
      "image": "碎冰指虎",
      "effectDescription": "击中敌人时：施加!{1}层![易伤]和!{2}层![霜冻]。\n攻击不会造成![霜冻]层数减少。",
      "description": "寒霜凝结的指虎，击碎冰层而不消散。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "triggerSoundEffect": "knuckle",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "knuckle_duster",
        "frost_emblem"
      ]
    },
    "ember_frost_blade": {
      "id": "ember_frost_blade",
      "name": "冰火双刃",
      "type": "weapon",
      "rarity": "epic",
      "shapePattern": "\n◆▣▣▣◉",
      "triggerTypeEffects": {
        "circle": {
          "damage": 10,
          "damageType": "physical",
          "staminaCost": 10,
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 2
            }
          ]
        },
        "diamond": {
          "damage": 10,
          "damageType": "physical",
          "staminaCost": 10,
          "applyEnemyStatus": [
            {
              "type": "frost",
              "stacks": 2
            }
          ]
        }
      },
      "image": "冰火双刃",
      "effectDescription": "▲触发：击中敌人时施加!{2}层![灼烧]。\n◆触发：击中敌人时施加!{2}层![霜冻]。",
      "description": "左手烈焰，右手寒冰。",
      "tags": [
        "melee"
      ],
      "triggerAnimation": "swing",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dual_blade",
        "balance_fang"
      ]
    }
  },
  "DefenseItems": {
    "plate_armor": {
      "id": "plate_armor",
      "name": "铠甲",
      "type": "defense",
      "rarity": "common",
      "shapePattern": "\n□☆☆□\n☆▣▣☆\n☆▣▣☆\n□☆☆□",
      "image": "铠甲",
      "effectDescription": "战斗开始时：获得${10}层![护甲]，☆位置每有一个#[配饰]额外增加${5}层。",
      "description": "满满的安全感。",
      "battleStartStatuses": [
        {
          "statusType": "armor",
          "baseStacks": 10,
          "buffBonusPerItem": 5,
          "buffTargetType": "accessory"
        }
      ]
    },
    "venomous_armor": {
      "id": "venomous_armor",
      "name": "剧毒反甲",
      "type": "defense",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "plate_armor",
        "poison_fang"
      ],
      "shapePattern": "\n□☆☆□\n☆▣▣☆\n☆▣▣☆\n□☆☆□",
      "image": "剧毒反甲",
      "effectDescription": "战斗开始时：获得${10}层![护甲]，☆位置每有一个#[配饰]额外增加${5}层。\n护甲抵挡敌人攻击时：施加${3}层![中毒]给该敌人。",
      "description": "管不住手的不要穿这个。",
      "battleStartStatuses": [
        {
          "statusType": "armor",
          "baseStacks": 10,
          "buffBonusPerItem": 5,
          "buffTargetType": "accessory"
        }
      ],
      "onArmorBlock": {
        "chance": 100,
        "applyStatus": {
          "type": "poison",
          "stacks": 3
        }
      },
      "tags": [
        "poison"
      ]
    },
    "frost_armor": {
      "id": "frost_armor",
      "name": "冰霜铠甲",
      "type": "defense",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "plate_armor",
        "frost_emblem"
      ],
      "shapePattern": "\n□☆☆□\n☆▣▣☆\n☆▣▣☆\n□☆☆□",
      "image": "冰霜铠甲",
      "effectDescription": "战斗开始时：获得${10}层![护甲]，☆位置每有一个#[配饰]额外增加${5}层。\n护甲抵挡敌人攻击时：施加${2}层![霜冻]给该敌人。",
      "description": "夏天必备防暑装备。",
      "battleStartStatuses": [
        {
          "statusType": "armor",
          "baseStacks": 10,
          "buffBonusPerItem": 5,
          "buffTargetType": "accessory"
        }
      ],
      "onArmorBlock": {
        "chance": 100,
        "applyStatus": {
          "type": "frost",
          "stacks": 2
        }
      },
      "tags": []
    },
    "stamina_gloves": {
      "id": "stamina_gloves",
      "name": "耐力手套",
      "type": "defense",
      "rarity": "common",
      "shapePattern": "☆▣▣☆",
      "image": "耐力手套",
      "effectDescription": "战斗开始时：获得!{10}耐力。\n☆位置每有一把#[武器]，增加!{5}耐力。",
      "description": "不下地牢的时候也能用来保暖。",
      "battleStartStamina": {
        "baseValue": 10,
        "buffBonusPerItem": 5,
        "buffTargetType": "weapon"
      }
    },
    "gale_gloves": {
      "id": "gale_gloves",
      "name": "疾风手套",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "\n▣▣□☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "noStaminaCost": true
        }
      },
      "image": "疾风手套",
      "effectDescription": "☆位置的#[武器]触发时：不消耗耐力。",
      "description": "节能等级：S",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "stamina_gloves",
        "wind_crystal"
      ]
    },
    "hunter_bracer": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "hunter_bracer",
      "name": "猎手护臂",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "\n☆☆▣☆☆\n☆☆▣☆☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyPlayerStatusOnMediumTrigger": [
            {
              "type": "armor",
              "stacks": 4
            }
          ]
        }
      },
      "image": "猎手护臂",
      "effectDescription": "☆位置的#[武器]被媒介触发时：获得!{4}层![护甲]。",
      "description": "饱经风霜的护臂。"
    },
    "eternal_hunt_armguard": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "eternal_hunt_armguard",
      "name": "永狩臂甲",
      "type": "defense",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "hunter_bracer",
        "charging_hourglass"
      ],
      "shapePattern": "\n☆☆▣☆☆\n☆☆▣☆☆",
      "buffs": {
        "star": {
          "targetTag": "projectile",
          "applyPlayerStatusOnMediumTrigger": [
            {
              "type": "armor",
              "stacks": 5
            }
          ]
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countTargetTag": "projectile",
        "countBuffPointTypes": [
          "star"
        ],
        "countSourceTypes": [
          "medium"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-cyan-300"
      },
      "battlePeriodicEffects": {
        "interval": 1,
        "multiplyOwnCounter": 2,
        "effects": []
      },
      "onLoopComplete": {
        "applyPlayerStatusFromOwnCounter": [
          {
            "type": "strength",
            "multiplier": 1
          }
        ],
        "clearOwnCounterAfterLoop": true
      },
      "image": "永狩臂甲",
      "effectDescription": "☆位置的$[投掷物]被媒介触发时：获得!{5}层![护甲]，计数${+1}。\n每隔#{1}秒：计数翻倍。\n触发球转满一圈时：获得等同于计数的![强力]，计数清空。",
      "description": "狩猎，从未停歇。"
    },
    "vampiric_gloves": {
      "id": "vampiric_gloves",
      "name": "吸血手套",
      "type": "defense",
      "rarity": "epic",
      "shapePattern": "☆▣▣☆",
      "image": "吸血手套",
      "effectDescription": "战斗开始时：获得!{10}耐力。\n☆位置的#[武器]击中敌人时：恢复造成伤害${50%}的生命值。",
      "description": "戴上前有伤口记得贴创可贴喔。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "stamina_gloves",
        "blood_stone"
      ],
      "battleStartStamina": {
        "baseValue": 10
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "lifeStealPercent": 50
        }
      }
    },
    "magic_gauntlet": {
      "id": "magic_gauntlet",
      "name": "魔导手套",
      "type": "defense",
      "rarity": "epic",
      "shapePattern": "\n□☆☆□\n□☆☆□\n□▣▣□\n□◇◇□\n□◇◇□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "useManaStackCost": 1
        },
        "diamond": {
          "targetTag": "magic",
          "triggerChanceStatus": [
            {
              "chance": 100,
              "statusType": "mana",
              "stacks": 1
            }
          ]
        }
      },
      "image": "魔导手套",
      "effectDescription": "☆位置的#[武器]触发时：消耗#{1}层![魔力]代替耐力消耗。\n◇位置的$[魔法]物品触发时：获得#{1}层![魔力]。",
      "description": "以魔力驱动武器。",
      "tags": [
        "magic"
      ]
    },
    "leather_boots": {
      "id": "leather_boots",
      "name": "皮靴",
      "type": "defense",
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "image": "皮靴",
      "effectDescription": "触发球转满一圈时：球速增加${5%}（最高${30%}）。",
      "description": "走得快，好世界。",
      "onLoopComplete": {
        "speedBoost": 0.05,
        "speedBoostMax": 0.3
      }
    },
    "prayerlight_spaulder": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "prayerlight_spaulder",
      "name": "祈光护肩",
      "type": "defense",
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "image": "祈光护肩",
      "effectDescription": "触发球转满一圈时：获得${6}层![护甲]。",
      "description": "清凉又舒适。",
      "onLoopComplete": {
        "manaCost": 1,
        "applyPlayerStatus": [
          {
            "type": "armor",
            "stacks": 6
          }
        ]
      },
      "tags": [
        "magic"
      ]
    },
    "swift_boots": {
      "id": "swift_boots",
      "name": "疾风靴",
      "type": "defense",
      "rarity": "rare",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "leather_boots",
        "wind_crystal"
      ],
      "shapePattern": "\n▣\n▣",
      "image": "疾风靴",
      "effectDescription": "触发球转满一圈时：球速增加${5%}（最高${30%}），恢复!{8}耐力。",
      "description": "步履如风。",
      "onLoopComplete": {
        "speedBoost": 0.05,
        "speedBoostMax": 0.3,
        "restoreStamina": 8
      }
    },
    "ironwall_boots": {
      "id": "ironwall_boots",
      "name": "铁壁战靴",
      "type": "defense",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "leather_boots",
        "plate_armor"
      ],
      "shapePattern": "\n☆▣☆\n☆▣☆\n☆☆☆",
      "image": "铁壁战靴",
      "effectDescription": "触发球转满一圈时：球速增加${5%}（最高${30%}），获得${5}层![护甲]。\n☆位置每有一个#[配饰]额外获得${3}层![护甲]。",
      "description": "稳如泰山。",
      "onLoopComplete": {
        "speedBoost": 0.05,
        "speedBoostMax": 0.3,
        "applyPlayerStatus": [
          {
            "type": "armor",
            "stacks": 5,
            "buffBonusPerItem": 3,
            "buffTargetType": "accessory"
          }
        ]
      }
    },
    "backpack_armor": {
      "id": "backpack_armor",
      "name": "行囊护甲",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "行囊护甲",
      "effectDescription": "触发球转满一圈时：获得等同于轨道区域内背包格子数量的![护甲]。",
      "description": "背得越多，越安全。",
      "onLoopComplete": {
        "armorByGrid": true
      }
    },
    "iron_mask": {
      "id": "iron_mask",
      "name": "铁面罩",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "☆☆▣☆☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyPlayerStatusOnTrigger": [
            {
              "type": "armor",
              "stacks": 3
            }
          ]
        }
      },
      "image": "铁面罩",
      "effectDescription": "☆位置的#[武器]触发时：获得${3}层![护甲]。",
      "description": "化装舞会也能用。"
    },
    "warrior_mask": {
      "id": "warrior_mask",
      "name": "战士面罩",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "\n☆☆▣☆☆\n☆☆▣☆☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyPlayerStatusOnTrigger": [
            {
              "type": "armor",
              "stacks": 3
            },
            {
              "type": "strength",
              "stacks": 1
            }
          ]
        }
      },
      "image": "战士面罩",
      "effectDescription": "☆位置的#[武器]触发时：获得${3}层![护甲]和!{1}层![强力]。",
      "description": "为了荣耀",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "iron_mask",
        "strength_emblem"
      ]
    },
    "cloak": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "cloak",
      "name": "斗篷",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "\n▣▣\n▣▣\n☆☆\n☆☆\n☆☆",
      "counterConfig": {
        "type": "battle",
        "displayMode": "current_over_max",
        "maxCount": 30,
        "capAtMax": true,
        "resetOnMax": false,
        "countTargetTag": "hidden_weapon",
        "countBuffPointTypes": [
          "star"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}/30",
        "color": "text-slate-200"
      },
      "image": "斗篷",
      "effectDescription": "☆位置的$[暗器]触发时：计数${+1}（最多${30}）。\n触发球转满一圈时：获得等同于计数的![护甲]。",
      "description": "拉风比实用更重要。",
      "onLoopComplete": {
        "applyPlayerStatusFromOwnCounter": [
          {
            "type": "armor"
          }
        ]
      }
    },
    "shadow_cloak": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "shadow_cloak",
      "name": "暗影披风",
      "type": "defense",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "cloak",
        "dark_emblem"
      ],
      "shapePattern": "\n▣▣\n▣▣\n☆☆\n☆☆\n☆☆",
      "buffs": {
        "star": {
          "targetTag": "hidden_weapon",
          "applyPlayerStatusOnTrigger": [
            {
              "type": "armor",
              "stacks": 5
            }
          ]
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countTargetTag": "hidden_weapon",
        "countBuffPointTypes": [
          "star"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-violet-300"
      },
      "image": "幻影披风",
      "effectDescription": "☆位置的$[暗器]触发时：获得${5}层![护甲]，计数${+1}。\n触发球转满一圈时：施加全体敌人等同于计数的![易伤]，计数清空。",
      "description": "披上这个你就是高阶刺客了",
      "onLoopComplete": {
        "applyAllEnemiesStatusFromOwnCounter": [
          {
            "type": "vulnerable"
          }
        ],
        "clearOwnCounterAfterLoop": true
      }
    },
    "shoulder_guard": {
      "id": "shoulder_guard",
      "name": "肩甲",
      "type": "defense",
      "rarity": "common",
      "shapePattern": "\n▣▣\n□▣",
      "image": "肩甲",
      "effectDescription": "触发球转满一圈时：获得${5}层![护甲]。",
      "description": "护住肩头，也护住下一次冲撞。",
      "onLoopComplete": {
        "staminaCost": 5,
        "applyPlayerStatus": [
          {
            "type": "armor",
            "stacks": 5
          }
        ]
      }
    },
    "reverse_scale_spaulder": {
      "id": "reverse_scale_spaulder",
      "name": "逆鳞肩甲",
      "type": "defense",
      "rarity": "rare",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "shoulder_guard",
        "reverse_scale"
      ],
      "shapePattern": "\n▣▣\n□▣",
      "image": "逆鳞肩甲",
      "effectDescription": "触发球转满一圈时：获得${4}层![护甲]和!{2}层![荆棘]。",
      "description": "战技：铁山靠。",
      "onLoopComplete": {
        "staminaCost": 5,
        "applyPlayerStatus": [
          {
            "type": "armor",
            "stacks": 4
          },
          {
            "type": "thorns",
            "stacks": 2
          }
        ]
      }
    },
    "rampage_boots": {
      "id": "rampage_boots",
      "name": "暴走靴",
      "type": "defense",
      "rarity": "rare",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "leather_boots",
        "frenzy_gem"
      ],
      "shapePattern": "\n▣\n▣",
      "image": "暴走靴",
      "effectDescription": "触发球转满一圈时：球速增加${5%}（最高${20%}），获得!{2}层![狂热]。",
      "description": "穿上就停不下来。",
      "onLoopComplete": {
        "speedBoost": 0.05,
        "speedBoostMax": 0.2,
        "applyPlayerStatus": [
          {
            "type": "frenzy",
            "stacks": 2
          }
        ]
      }
    },
    "buckler": {
      "id": "buckler",
      "name": "圆盾",
      "type": "defense",
      "rarity": "common",
      "shapePattern": "\n◉\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 8,
          "applyPlayerStatus": [
            {
              "type": "armor",
              "stacks": 10
            }
          ]
        }
      },
      "image": "圆盾",
      "effectDescription": "触发时：获得${10}层![护甲]。",
      "description": "安全感。"
    },
    "heavy_shield": {
      "id": "heavy_shield",
      "name": "重盾",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "\n□◉◉\n☆▣▣\n☆▣▣\n☆▣▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 10
        }
      },
      "triggerBonusStatuses": [
        {
          "statusType": "armor",
          "baseStacks": 10,
          "buffPointType": "star",
          "buffBonusPerItem": 4,
          "buffTargetType": "accessory"
        }
      ],
      "image": "重盾",
      "effectDescription": "触发时：获得${10}层![护甲]。\n☆位置每有一个#[配饰]额外增加${4}层![护甲]。",
      "description": "净重50kg。"
    },
    "impact_shield": {
      "id": "impact_shield",
      "name": "冲击盾",
      "type": "defense",
      "rarity": "epic",
      "shapePattern": "\n□□◉◉\n☆☆▣▣\n☆☆▣▣\n☆☆▣▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 10,
          "physicalDamageEqualToArmorGained": true
        }
      },
      "triggerBonusStatuses": [
        {
          "statusType": "armor",
          "baseStacks": 10,
          "buffPointType": "star",
          "buffBonusPerItem": 4,
          "buffTargetType": "accessory"
        }
      ],
      "image": "冲击盾",
      "effectDescription": "触发时：获得${10}层![护甲]。\n☆位置每有一个#[配饰]额外增加${4}层![护甲]。\n触发获得![护甲]时：对敌人造成等同获得![护甲]的物理伤害。",
      "description": "举着冲锋就行了。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "heavy_shield",
        "whetstone"
      ]
    },
    "arm_shield": {
      "id": "arm_shield",
      "name": "鳞甲臂盾",
      "type": "defense",
      "rarity": "common",
      "shapePattern": "◉▣▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "applyPlayerStatus": [
            {
              "type": "armor",
              "stacks": 4
            }
          ]
        }
      },
      "image": "鳞甲臂盾",
      "effectDescription": "触发时：获得${4}层![护甲]。\n护甲抵挡敌人攻击时：有${10%}概率给予敌人![1]层![眩晕]。",
      "description": "弹反。",
      "onArmorBlock": {
        "chance": 10,
        "applyStatus": {
          "type": "stun",
          "stacks": 1
        }
      }
    },
    "rebirth_arm_shield": {
      "id": "rebirth_arm_shield",
      "name": "回生臂盾",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "◉▣▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "applyPlayerStatus": [
            {
              "type": "armor",
              "stacks": 6
            }
          ]
        }
      },
      "image": "回生臂盾",
      "effectDescription": "触发时：获得${6}层![护甲]。\n护甲抵挡敌人攻击时：获得!{2}层![疗愈]。",
      "description": "挨打补血。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "arm_shield",
        "life_emblem"
      ],
      "onArmorBlock": {
        "chance": 100,
        "applyPlayerStatus": {
          "type": "regeneration",
          "stacks": 2
        }
      }
    },
    "reverse_feather_armguard": {
      "id": "reverse_feather_armguard",
      "name": "逆羽臂甲",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "◉▣▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "applyPlayerStatus": [
            {
              "type": "armor",
              "stacks": 6
            }
          ]
        }
      },
      "image": "逆羽臂甲",
      "effectDescription": "触发时：获得${6}层![护甲]。\n护甲抵挡敌人攻击时：获得!{2}层![荆棘]。",
      "description": "很容易扎到自己。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "reverse_scale",
        "arm_shield"
      ],
      "onArmorBlock": {
        "chance": 100,
        "applyPlayerStatus": {
          "type": "thorns",
          "stacks": 2
        }
      }
    },
    "dragon_scale_shield": {
      "id": "dragon_scale_shield",
      "name": "龙鳞盾",
      "type": "defense",
      "rarity": "epic",
      "shapePattern": "\n□◉◉\n☆▣▣\n☆▣▣\n☆▣▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 10
        }
      },
      "triggerBonusStatuses": [
        {
          "statusType": "armor",
          "baseStacks": 10,
          "buffPointType": "star",
          "buffBonusPerItem": 4,
          "buffTargetType": "accessory"
        },
        {
          "statusType": "thorns",
          "baseStacks": 2,
          "buffPointType": "star",
          "buffBonusPerItem": 1,
          "buffTargetType": "accessory"
        }
      ],
      "image": "龙鳞盾",
      "effectDescription": "触发时：获得${10}层![护甲]和${2}层![荆棘]。\n☆位置每有一个#[配饰]额外增加${4}层![护甲]和${1}层![荆棘]。",
      "description": "一片一片精心贴上去的。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "reverse_scale",
        "heavy_shield"
      ]
    },
    "arcane_barrier": {
      "id": "arcane_barrier",
      "name": "秘法壁障",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "circle": {
          "manaCost": 2,
          "applyPlayerStatus": [
            {
              "type": "armor",
              "stacks": 25
            }
          ]
        }
      },
      "image": "秘法壁障",
      "effectDescription": "触发时：消耗${2}层![魔力]，获得${25}层![护甲]。",
      "description": "魔法护盾。",
      "tags": [
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "buckler",
        "magic_emblem"
      ]
    },
    "ice_crystal_shield": {
      "id": "ice_crystal_shield",
      "name": "冰晶盾",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 8,
          "applyPlayerStatus": [
            {
              "type": "armor",
              "stacks": 10
            }
          ]
        }
      },
      "image": "冰晶盾",
      "effectDescription": "触发时：获得${10}层![护甲]。\n护甲抵挡敌人攻击时：给予敌人!{2}层![霜冻]。",
      "description": "冻手冻脚。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "buckler",
        "frost_emblem"
      ],
      "onArmorBlock": {
        "chance": 100,
        "applyStatus": {
          "type": "frost",
          "stacks": 2
        }
      }
    },
    "gold_shield": {
      "id": "gold_shield",
      "name": "金钱盾",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣▣\n▣▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 8,
          "applyPlayerStatus": [
            {
              "type": "armor",
              "stacks": 10
            }
          ]
        }
      },
      "image": "金钱盾",
      "effectDescription": "触发时：获得${10}层![护甲]。\n护甲抵挡敌人攻击时：获得${1}金币。",
      "description": "最好的投资就是保护自己。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "buckler",
        "gold_dart"
      ],
      "onArmorBlock": {
        "chance": 100,
        "goldGain": 1
      }
    },
    "spartan_helmet": {
      "id": "spartan_helmet",
      "name": "斯巴达战盔",
      "type": "defense",
      "rarity": "legendary",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "warrior_mask",
        "blood_contract"
      ],
      "shapePattern": "\n☆☆▣☆☆\n☆☆▣☆☆",
      "image": "斯巴达战盔",
      "effectDescription": "战斗开始时：获得${10}层![强力]，☆位置每有一个#[武器]额外${+5}层。\n☆位置的#[武器]触发时：获得${5}层![护甲]和!{2}层![强力]，基于已损失生命值比例加成。（每${1%}额外加!{1}层![护甲]和!{1}层![强力]）",
      "description": "This is SPARTA !!!",
      "battleStartStatuses": [
        {
          "statusType": "strength",
          "baseStacks": 10,
          "buffBonusPerItem": 5,
          "buffTargetType": "weapon"
        }
      ],
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyPlayerStatusOnTrigger": [
            {
              "type": "armor",
              "stacks": 5
            },
            {
              "type": "strength",
              "stacks": 2
            }
          ],
          "applyPlayerStatusOnTriggerByHpLossPercent": [
            {
              "type": "armor",
              "stacksPerPercent": 1
            },
            {
              "type": "strength",
              "stacksPerPercent": 1
            }
          ]
        }
      }
    },
    "bladeguard_badge": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "bladeguard_badge",
      "name": "护刃肩章",
      "type": "defense",
      "rarity": "rare",
      "shapePattern": "\n□☆□\n☆▣☆\n□☆□",
      "triggerTypeEffects": {
        "self": {
          "onPlayerHit": true,
          "triggerSource": [
            "enemy_attack"
          ]
        }
      },
      "triggerBonusStatuses": [
        {
          "statusType": "armor",
          "baseStacks": 4,
          "buffBonusPerItem": 2,
          "buffTargetType": "weapon",
          "buffTargetTag": "melee",
          "buffPointType": "star"
        }
      ],
      "image": "护刃肩章",
      "effectDescription": "受到攻击时：获得!{4}层![护甲]，☆位置每有一个$[近战]武器额外增加!{2}层。",
      "description": "能打能抗，全靠护甲。",
      "tags": []
    }
  },
  "AccessoryItems": {
    "nimble_wraps": {
      "id": "nimble_wraps",
      "name": "轻盈裹手",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆□☆\n□▣□\n☆□☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "staminaCostMultiplier": 0.5
        }
      },
      "image": "轻盈裹手",
      "effectDescription": "☆位置的#[武器]触发时：耐力消耗减半。",
      "description": "效率翻倍，工资不变。",
      "tags": []
    },
    "resonance_charm": {
      "id": "resonance_charm",
      "name": "共鸣护符",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□□☆\n□☆□☆\n☆□▣□☆\n□☆□☆\n□□☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "healPercentOnMediumTrigger": 1
        }
      },
      "image": "共鸣护符",
      "effectDescription": "☆位置的#[武器]被媒介触发时：恢复%{1%}最大生命值。",
      "description": "哔哔哔..."
    },
    "swift_ring": {
      "id": "swift_ring",
      "name": "迅捷戒指",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "speedBoostDuration": 3000,
          "speedBoost": 0.3
        }
      },
      "image": "迅捷戒指",
      "effectDescription": "触发时：球速增加${30%}，持续#{3}秒。",
      "description": "冲冲冲！"
    },
    "spirit_chime": {
      "id": "spirit_chime",
      "name": "灵息铃",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□☆□\n☆▣☆\n□☆□",
      "buffs": {
        "star": {
          "targetTag": "creature",
          "healOnTrigger": 6
        }
      },
      "image": "灵息铃",
      "effectDescription": "☆位置的#[生物]触发时：恢复%{6}点生命值。",
      "description": "铃铛一响，生灵复苏。"
    },
    "spirit_gale_chime": {
      "id": "spirit_gale_chime",
      "name": "灵风铃环",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□▣□\n□▣□\n☆☆☆\n□☆",
      "buffs": {
        "star": {
          "targetTag": "creature",
          "healPercentOnTrigger": 1,
          "speedBoost": 0.2,
          "speedBoostDuration": 1000
        }
      },
      "image": "灵风铃环",
      "effectDescription": "☆位置的#[生物]触发时：恢复%{1%}最大生命值，球速增加${20%}，持续#{1}秒。",
      "description": "挂脖子上可以跑得更快。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "swift_ring",
        "spirit_chime"
      ]
    },
    "beast_soul_chime": {
      "id": "beast_soul_chime",
      "name": "兽魂战铃",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n☆☆☆□\n☆□☆□\n☆☆▣◇\n□□◇◇",
      "buffs": {
        "diamond": {
          "targetType": "weapon",
          "healPercentFromSourceCounter": {
            "multiplier": 1
          },
          "applyPlayerStatusFromSourceCounter": [
            {
              "type": "strength",
              "multiplier": 1
            }
          ]
        }
      },
      "counterFromBuffTargets": {
        "buffPointType": "star",
        "targetTag": "creature",
        "countPerItem": 1
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-amber-300"
      },
      "image": "兽魂战铃",
      "effectDescription": "☆位置每有一个#[生物]：计数${+1}。\n◇位置的#[武器]触发时：恢复（%{1%}×计数）最大生命值，获得等同于计数的![强力]。",
      "description": "生物竞技场唯一指定合作伙伴。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "spirit_chime",
        "strength_emblem"
      ]
    },
    "clockwork": {
      "id": "clockwork",
      "name": "发条",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆\n□☆□□\n□□☆▣\n□☆□□\n☆",
      "buffs": {
        "star": {
          "targetTag": "doll",
          "healPercentOnTrigger": 3
        }
      },
      "image": "发条",
      "effectDescription": "☆位置的$[娃娃]触发时：恢复%{3%}最大生命值。",
      "description": "不知道哪个娃娃掉出来的零件..."
    },
    "dragonfang_gear": {
      "id": "dragonfang_gear",
      "name": "啮骨棘轮",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□☆□\n◇▣◇\n□☆□",
      "buffs": {
        "diamond": {
          "targetType": "weapon",
          "addCritDamageFromSourceCounter": 10
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countTargetTag": "doll",
        "countBuffPointTypes": [
          "star"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-amber-200"
      },
      "image": "啮骨棘轮",
      "effectDescription": "☆位置的$[娃娃]触发时：计数${+1}。\n◇位置的#[武器]暴击伤害增加（${10%}×计数）。",
      "description": "本产品由娃娃驱动。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "dragon_fang",
        "clockwork"
      ]
    },
    "lightning_ball": {
      "id": "lightning_ball",
      "name": "闪电球",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n□☆□\n☆▣☆\n□☆□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyEnemyStatusOnHit": [
            {
              "type": "slow",
              "stacks": 1
            }
          ]
        }
      },
      "image": "闪电球",
      "effectDescription": "☆位置的#[武器]触发时：施加!{1}层![凝滞]。",
      "description": "球形闪电！"
    },
    "healing_stone": {
      "id": "healing_stone",
      "name": "治疗石",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n  ◉\n  ▣",
      "triggerTypeEffects": {
        "circle": {
          "heal": 5,
          "staminaCost": 3
        }
      },
      "image": "治疗石",
      "description": "回...回满了吗？"
    },
    "magic_orb": {
      "id": "magic_orb",
      "name": "魔法球",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n  ◉\n  ▣",
      "triggerTypeEffects": {
        "circle": {
          "applyPlayerStatus": [
            {
              "type": "mana",
              "stacks": 2
            }
          ]
        }
      },
      "image": "魔法球",
      "effectDescription": "触发时：获得${2}点![魔力]。",
      "description": "想摔破球看看里面有什么。",
      "tags": [
        "magic"
      ]
    },
    "spring_stone": {
      "id": "spring_stone",
      "name": "疗愈结铃",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "applyPlayerStatus": [
            {
              "type": "regeneration",
              "stacks": 3
            }
          ]
        }
      },
      "image": "疗愈结铃",
      "effectDescription": "触发时：获得!{3}层![疗愈]。",
      "description": "治愈之声。",
      "triggerAnimation": "shake",
      "triggerSoundEffect": "healingBell"
    },
    "sacred_bell": {
      "id": "sacred_bell",
      "name": "圣铃",
      "type": "accessory",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "spring_stone",
        "holy_emblem"
      ],
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "applyPlayerStatus": [
            {
              "type": "regeneration",
              "stacks": 4
            },
            {
              "type": "shelter",
              "stacks": 1
            }
          ]
        }
      },
      "image": "圣铃",
      "effectDescription": "触发时：获得!{4}层![疗愈]和!{1}层![庇护]。",
      "description": "救赎之音。",
      "triggerAnimation": "shake",
      "triggerSoundEffect": "healingBell"
    },
    "archangel": {
      "id": "archangel",
      "name": "大天使",
      "type": "accessory",
      "rarity": "legendary",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "sacred_bell",
        "healing_angel"
      ],
      "shapePattern": "\n□□□▣▣\n□□□▣▣\n□□☆◇◇☆\n□☆□◇◇□☆\n☆□□◇◇□□☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "triggerChanceStatus": [
            {
              "chance": 100,
              "statusType": "regeneration",
              "stacks": 2
            }
          ]
        },
        "diamond": {
          "targetType": "accessory",
          "triggerChanceStatus": [
            {
              "chance": 100,
              "statusType": "shelter",
              "stacks": 1
            }
          ]
        }
      },
      "image": "大天使",
      "effectDescription": "☆位置的#[武器]触发时：获得!{2}层![疗愈]。\n◇位置的#[配饰]触发时：获得!{1}层![庇护]。",
      "description": "天使降临我家。",
      "tags": [
        "creature"
      ]
    },
    "exorcism_order": {
      "id": "exorcism_order",
      "name": "驱魔令",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "image": "驱魔令",
      "effectDescription": "触发球转满一圈时：移除敌人${3}层正面状态。",
      "description": "退！退！退！",
      "onLoopComplete": {
        "staminaCost": 3,
        "removeEnemyPositiveOnLoop": 3
      },
      "triggerAnimation": "shake"
    },
    "blazing_verdict": {
      "id": "blazing_verdict",
      "name": "焚决",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n☆☆▣☆\n□☆▣☆☆",
      "image": "焚决",
      "effectDescription": "☆位置的物品由触发球触发时：计数${+1}。\n触发球转满一圈时：对全体敌人造成等同于计数的物理伤害。",
      "description": "这玩意在小说里不是神器吗？",
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countSourceTypes": [
          "ball"
        ],
        "onMaxEffects": []
      },
      "onLoopComplete": {
        "damageAllEnemiesByCounterMultiplier": 1
      }
    },
    "phase_turnwheel": {
      "id": "phase_turnwheel",
      "name": "折相转轮",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n▣□☆",
      "onLoopComplete": {
        "rotateStarTargets": true
      },
      "image": "折相转轮",
      "effectDescription": "触发球转满一圈时：若☆位置的物品旋转后占格不变，使其旋转#{90}度。",
      "description": "呃...这玩意要来干嘛？",
      "triggerAnimation": "spin",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "metronome",
        "guardian_anchor"
      ]
    },
    "omen_badge": {
      "id": "omen_badge",
      "name": "祸兆徽记",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "☆☆▣",
      "buffs": {
        "star": {
          "applyRandomNegativeStatusOnTrigger": 1
        }
      },
      "image": "祸兆徽记",
      "effectDescription": "☆位置的物品触发时：对随机敌人施加!{1}层随机负面状态。",
      "description": "当它微微发烫时，就有人要倒霉了。"
    },
    "plague_sigil_charm": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "plague_sigil_charm",
      "name": "疫印护符",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n☆☆☆▣☆☆☆\n☆☆☆▣☆☆☆\n",
      "buffs": {
        "star": {
          "targetTag": "projectile",
          "applyRandomNegativeStatusOnMediumTrigger": 2
        }
      },
      "image": "疫印护符",
      "effectDescription": "☆位置的$[投掷物]被媒介触发时：对随机敌人施加!{2}层随机负面状态。",
      "description": "护符护符，护在哪？",
      "tags": [],
      "recipe": [
        "omen_badge",
        "evil_eye"
      ]
    },
    "multi_pin_sight": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "multi_pin_sight",
      "name": "多针瞄具",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□☆\n☆▣☆\n□☆",
      "buffs": {
        "star": {
          "targetTag": "projectile",
          "addCritRate": 20
        }
      },
      "image": "多针瞄具",
      "effectDescription": "☆位置的$[投掷物]暴击率${+20%}。",
      "description": "瞄准，射！",
      "tags": []
    },
    "exorcism_crosshair": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "exorcism_crosshair",
      "name": "破魔准星",
      "type": "accessory",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "multi_pin_sight",
        "exorcism_order"
      ],
      "shapePattern": "\n□☆\n☆▣☆\n□☆",
      "buffs": {
        "star": {
          "targetTag": "projectile",
          "addCritRate": 20,
          "removeEnemyPositiveOnCrit": 3
        }
      },
      "image": "破魔准星",
      "effectDescription": "☆位置的$[投掷物]暴击率${+20%}。\n☆位置的$[投掷物]触发暴击时：移除敌人${3}层正面状态。",
      "description": "对魔宝具之一。",
      "tags": [
        "magic"
      ]
    },
    "whetstone": {
      "id": "whetstone",
      "name": "磨刀石",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n□□☆□\n□□☆□\n☆☆▣☆☆\n□□☆□\n□□☆□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "addDamage": 2
        }
      },
      "image": "磨刀石",
      "effectDescription": "☆位置的#[武器]!{+2}攻击。",
      "description": "磨刀不误砍柴工。"
    },
    "serpent_ring": {
      "id": "serpent_ring",
      "name": "蛇蝎戒指",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆☆☆\n□▣□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyEnemyStatusOnTrigger": [
            {
              "type": "poison",
              "stacks": 1
            }
          ]
        }
      },
      "image": "蛇蝎戒指",
      "effectDescription": "☆位置的#[武器]触发时：施加!{1}层![中毒]。",
      "description": "请勿将该戒指戴在手上。",
      "tags": [
        "poison"
      ]
    },
    "four_leaf_clover": {
      "id": "four_leaf_clover",
      "name": "四叶草",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n□☆□\n☆▣☆\n□☆□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "addCritRate": 10
        }
      },
      "image": "四叶草",
      "effectDescription": "☆位置的#[武器]${+10%}暴击率。",
      "description": "爆！爆！爆！"
    },
    "dragon_fang": {
      "id": "dragon_fang",
      "name": "龙牙",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n☆▣☆\n☆▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "addCritDamage": 50
        }
      },
      "image": "龙牙",
      "effectDescription": "☆位置的#[武器]${+50%}暴击伤害。",
      "description": "龙之牙，锋利无比。"
    },
    "gold_rush": {
      "id": "gold_rush",
      "name": "赏金标记",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□☆□\n□□□\n▣▣▣\n□□□\n□☆□",
      "image": "赏金标记",
      "effectDescription": "☆位置的#[武器]暴击时：计数${+1}（最多${50}）。\n战斗胜利时：获得等同计数金额的金币。",
      "description": "每一次暴击，都是一笔赏金。",
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 50,
        "capAtMax": true,
        "resetOnMax": false,
        "countTargetType": "weapon",
        "countOnCrit": true,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}g",
        "color": "text-yellow-400"
      },
      "battleEndEffects": [
        {
          "type": "gold_from_counter",
          "maxGold": 50
        }
      ]
    },
    "blood_stone": {
      "id": "blood_stone",
      "name": "血之石",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆□☆\n□▣□\n☆□☆",
      "image": "血之石",
      "effectDescription": "☆位置的#[武器]触发时：计数${+1}。\n计数满${10}时：恢复%{5%}生命值。",
      "description": "据说能治疗贫血。",
      "counterConfig": {
        "type": "battle",
        "maxCount": 10,
        "resetOnMax": true,
        "countTargetType": "weapon",
        "onMaxEffects": [
          {
            "type": "heal",
            "value": 5,
            "isPercentage": true
          }
        ]
      }
    },
    "biphasic_pendant": {
      "id": "biphasic_pendant",
      "name": "双相坠饰",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□▣□\n◉▣◉",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 0,
          "restoreStamina": 10,
          "applyPlayerStatus": [
            {
              "type": "vitality",
              "stacks": 1
            }
          ]
        }
      },
      "image": "双相坠饰",
      "effectDescription": "触发时：${50%}概率恢复!{10}耐力，${50%}概率获得!{1}层![活力]。",
      "description": "是大麻，我在里面加了大麻。",
      "triggerAnimation": "shake",
      "triggerSoundEffect": "bell"
    },
    "reverse_scale": {
      "id": "reverse_scale",
      "name": "逆鳞",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n☆☆☆\n☆▣☆\n☆☆☆",
      "image": "逆鳞",
      "effectDescription": "战斗开始时：获得${4}层![荆棘]。\n☆位置每有一个#[防具]额外${+2}层![荆棘]。",
      "description": "距离产生美。",
      "battleStartStatuses": [
        {
          "statusType": "thorns",
          "baseStacks": 4,
          "buffBonusPerItem": 2,
          "buffTargetType": "defense"
        }
      ]
    },
    "rose_brooch": {
      "id": "rose_brooch",
      "name": "蔷薇胸针",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□□□☆\n□□☆\n□☆\n▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyPlayerStatusOnTrigger": [
            {
              "type": "thorns",
              "stacks": 2
            }
          ]
        }
      },
      "image": "蔷薇胸针",
      "effectDescription": "☆位置的#[武器]触发时：获得!{2}层![荆棘]。",
      "description": "带刺的不只是修辞。"
    },
    "bulwark_brooch": {
      "id": "bulwark_brooch",
      "name": "壁垒徽章",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□□☆□\n☆☆▣☆☆\n□□☆□",
      "buffs": {
        "star": {
          "targetType": "defense",
          "doubleArmorChance": 30
        }
      },
      "image": "壁垒徽章",
      "effectDescription": "☆位置的#[防具]触发时：有${30%}概率获得双倍护甲。",
      "description": "叠甲俱乐部徽章。"
    },
    "stone_mask": {
      "id": "stone_mask",
      "name": "石鬼面具",
      "type": "accessory",
      "rarity": "legendary",
      "shapePattern": "\n□□☆☆\n◇☆▣▣☆◇\n☆◇▣▣◇☆\n□□◇◇",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "healPercentOnTrigger": 2
        },
        "diamond": {
          "targetType": "defense",
          "applyPlayerStatusOnTrigger": [
            {
              "type": "armor",
              "stacks": 10
            }
          ]
        }
      },
      "image": "石鬼面具",
      "effectDescription": "☆位置的#[武器]触发时：恢复%{2%}最大生命值。\n◇位置的#[防具]触发时：获得${10}层![护甲]。",
      "description": "我不做人啦！JOJO！",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "iron_mask",
        "blood_stone",
        "stone"
      ]
    },
    "lucky_doll": {
      "id": "lucky_doll",
      "name": "幸运娃娃",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "幸运娃娃",
      "effectDescription": "战斗开始时：获得${4}层随机正面状态。\n每隔#{4}秒：获得${2}层随机正面状态。",
      "description": "背包挂件排行榜第一名。",
      "battleStartRandomEffects": [
        {
          "target": "player",
          "type": "positive",
          "stacks": 4
        }
      ],
      "battlePeriodicEffects": {
        "interval": 4,
        "effects": [
          {
            "target": "player",
            "type": "positive",
            "stacks": 2
          }
        ]
      },
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-emerald-400"
      },
      "triggerAnimation": "vibrate",
      "tags": [
        "doll"
      ]
    },
    "voodoo_doll": {
      "id": "voodoo_doll",
      "name": "巫毒娃娃",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "巫毒娃娃",
      "effectDescription": "战斗开始时：随机敌人获得${4}层随机负面状态。\n每隔#{4}秒：随机敌人获得${2}层随机负面状态。",
      "description": "背包挂件排行榜倒数第一名。",
      "battleStartRandomEffects": [
        {
          "target": "random_enemy",
          "type": "negative",
          "stacks": 4
        }
      ],
      "battlePeriodicEffects": {
        "interval": 4,
        "effects": [
          {
            "target": "random_enemy",
            "type": "negative",
            "stacks": 2
          }
        ]
      },
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-purple-400"
      },
      "triggerAnimation": "vibrate",
      "tags": [
        "doll"
      ]
    },
    "pin_doll": {
      "id": "pin_doll",
      "name": "针刺娃娃",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "针刺娃娃",
      "effectDescription": "战斗开始时：获得${4}层![荆棘]。\n每隔#{4}秒：获得${2}层![荆棘]。",
      "description": "只能看不能玩的娃娃。",
      "battleStartStatuses": [
        {
          "statusType": "thorns",
          "baseStacks": 4
        }
      ],
      "battlePeriodicEffects": {
        "interval": 4,
        "effects": [
          {
            "target": "player",
            "type": "specific",
            "stacks": 2,
            "statusType": "thorns"
          }
        ]
      },
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-rose-400"
      },
      "triggerAnimation": "vibrate",
      "tags": [
        "doll"
      ]
    },
    "poison_doll": {
      "id": "poison_doll",
      "name": "剧毒娃娃",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "剧毒娃娃",
      "effectDescription": "战斗开始时：施加全体敌人${4}层![中毒]。\n每隔#{4}秒：触发全体敌人![中毒]结算。",
      "description": "有点小众。",
      "battleStartEnemyStatuses": [
        {
          "statusType": "poison",
          "baseStacks": 4
        }
      ],
      "battlePeriodicEffects": {
        "interval": 4,
        "effects": [
          {
            "target": "all_enemies",
            "type": "status_tick",
            "stacks": 0,
            "statusType": "poison"
          }
        ]
      },
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-lime-400"
      },
      "triggerAnimation": "vibrate",
      "tags": [
        "doll",
        "poison"
      ]
    },
    "straw_doll": {
      "id": "straw_doll",
      "name": "稻草娃娃",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "triggerTypeEffects": {
        "self": {
          "onPlayerHit": true,
          "triggerSource": [
            "enemy_attack"
          ],
          "applyRandomNegativeStatusToSelected": {
            "stacks": 2
          }
        }
      },
      "image": "稻草娃娃",
      "effectDescription": "被敌人攻击时触发：施加${2}层随机负面状态给该敌人。",
      "description": "娃娃里面不会有纳豆吧。",
      "triggerAnimation": "vibrate",
      "tags": [
        "doll"
      ]
    },
    "inferno_doll": {
      "id": "inferno_doll",
      "name": "焚灭娃娃",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n☆▣☆\n□▣□",
      "image": "焚灭娃娃",
      "effectDescription": "☆位置的物品每触发一次：计数${+1}。\n计数满${10}时：对全体敌人造成#{50}点伤害。",
      "description": "别惹我，不然我就烧了你。",
      "triggerAnimation": "vibrate",
      "tags": [
        "doll"
      ],
      "counterConfig": {
        "type": "battle",
        "maxCount": 10,
        "resetOnMax": true,
        "onMaxEffects": [
          {
            "type": "damage_all_enemies",
            "value": 50
          }
        ]
      }
    },
    "chant_doll": {
      "id": "chant_doll",
      "name": "祈咒娃娃",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "applyRandomPositiveStatus": {
            "stacks": 4
          },
          "applyRandomNegativeStatus": {
            "stacks": 4
          }
        }
      },
      "image": "祈咒娃娃",
      "effectDescription": "触发时：获得${4}层随机正面状态，随机敌人获得${4}层随机负面状态。",
      "description": "对的对的，啊。不对！",
      "triggerAnimation": "vibrate",
      "tags": [
        "doll"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "lucky_doll",
        "voodoo_doll"
      ]
    },
    "dark_emblem": {
      "id": "dark_emblem",
      "name": "黑暗纹章",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n☆☆☆\n☆▣☆\n☆☆☆",
      "image": "黑暗纹章",
      "effectDescription": "战斗开始时：全体敌人获得${2}层![易伤]。\n☆位置每有一个#[武器]额外${+1}层。",
      "description": "🖤",
      "battleStartEnemyStatuses": [
        {
          "statusType": "vulnerable",
          "baseStacks": 2,
          "buffBonusPerItem": 1,
          "buffTargetType": "weapon"
        }
      ]
    },
    "void_matter": {
      "id": "void_matter",
      "name": "虚空物质",
      "type": "accessory",
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "虚空物质",
      "hostBagVoid": true,
      "effectDescription": "!{虚无}：所在背包不参与轨道计算。",
      "description": "一团没有重量的暗物质。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.smallBagLover"
      }
    },
    "silence_stone": {
      "id": "silence_stone",
      "name": "缄默石",
      "type": "accessory",
      "rarity": "rare",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "stone",
        "dark_emblem"
      ],
      "shapePattern": "\n☆\n☆\n▣\n☆\n☆",
      "image": "缄默石",
      "effectDescription": "☆位置的#[武器]触发时：有（计数×${5%}）的概率![打断]敌人，若触发![打断]敌人效果计数清空，否则计数${+1}。",
      "description": "耐心攒劲，一击撂倒。",
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countBuffPointTriggers": false,
        "countTargetType": "weapon",
        "countBuffPointTypes": [
          "star"
        ],
        "interruptChanceFromCounterOnWeaponTrigger": {
          "chancePercentPerCounter": 5
        },
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-purple-300"
      }
    },
    "frost_emblem": {
      "id": "frost_emblem",
      "name": "冰霜纹章",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n☆☆☆\n☆▣☆\n☆☆☆",
      "image": "冰霜纹章",
      "effectDescription": "战斗开始时：全体敌人获得${2}层![霜冻]。\n☆位置每有一个#[武器]额外${+1}层。",
      "description": "❄️",
      "battleStartEnemyStatuses": [
        {
          "statusType": "frost",
          "baseStacks": 2,
          "buffBonusPerItem": 1,
          "buffTargetType": "weapon"
        }
      ]
    },
    "life_emblem": {
      "id": "life_emblem",
      "name": "生命纹章",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n☆☆☆\n☆▣☆\n☆☆☆",
      "image": "生命纹章",
      "effectDescription": "战斗开始时：获得${2}层![疗愈]。\n☆位置每有一个#[武器]额外${+1}层。",
      "description": "🍀",
      "battleStartStatuses": [
        {
          "statusType": "regeneration",
          "baseStacks": 2,
          "buffBonusPerItem": 1,
          "buffTargetType": "weapon"
        }
      ]
    },
    "frenzy_gem": {
      "id": "frenzy_gem",
      "name": "狂热宝石",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 3,
          "applyPlayerStatus": [
            {
              "type": "frenzy",
              "stacks": 2
            }
          ]
        }
      },
      "image": "狂热宝石",
      "effectDescription": "触发时：获得!{2}层![狂热]。",
      "description": "奥运会指定违禁品。"
    },
    "frenzy_conduit": {
      "id": "frenzy_conduit",
      "name": "狂热导线",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆☆▣▣☆",
      "buffs": {
        "star": {
          "triggerChanceStatus": [
            {
              "chance": 100,
              "statusType": "frenzy",
              "stacks": 1
            }
          ]
        }
      },
      "image": "狂热导线",
      "effectDescription": "☆位置的物品触发时：获得!{1}层![狂热]。",
      "description": "突突突，加速！"
    },
    "linked_prism_core": {
      "id": "linked_prism_core",
      "name": "联动棱芯",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□□□◇□\n☆☆☆▣☆☆☆\n□□□◇□",
      "buffs": {
        "diamond": {
          "targetType": "weapon",
          "addDamageFromSourceCounter": 1
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countTargetType": "accessory",
        "countBuffPointTypes": [
          "star"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-fuchsia-300"
      },
      "image": "联动棱芯",
      "effectDescription": "☆位置的#[配饰]触发时：计数${+1}。\n◇位置的#[武器]攻击增加等同于计数。",
      "description": "联动，什么联动，谁和谁联动？"
    },
    "tag_resonance_prism": {
      "id": "tag_resonance_prism",
      "name": "同调棱镜",
      "type": "accessory",
      "rarity": "legendary",
      "shapePattern": "\n□□☆□□\n☆□□□☆\n□□▣□\n□□□□□\n□□◇□",
      "sharedTagGrant": {
        "sourceBuffPointType": "star",
        "targetBuffPointType": "diamond"
      },
      "image": "同调棱镜",
      "effectDescription": "若☆位置的物品都具有相同标签时：◇位置的物品具有这些标签。",
      "description": "同调召唤。"
    },
    "arcane_tag_lens": {
      "id": "arcane_tag_lens",
      "name": "秘法透镜",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n☆\n▣",
      "buffs": {
        "star": {
          "addTags": [
            "magic"
          ]
        }
      },
      "image": "秘法透镜",
      "effectDescription": "☆位置的物品具有$[魔法]标签。",
      "description": "我也可以当魔法少女吗？",
      "tags": [
        "magic"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.magicVictory"
      }
    },
    "small_weapon_sanctifier": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "small_weapon_sanctifier",
      "name": "圣羽远瞳",
      "type": "accessory",
      "rarity": "legendary",
      "shapePattern": "▣☆☆☆☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetMaxCellCount": 2,
          "addTags": [
            "ranged"
          ]
        }
      },
      "image": "圣羽远瞳",
      "effectDescription": "☆位置格子数小于#{3}的#[武器]具有$[远程]标签。",
      "description": "匕首发射出去很合理吧。",
      "tags": [
        "magic"
      ]
    },
    "comet_sling_core": {
      "id": "comet_sling_core",
      "name": "彗射星核",
      "type": "accessory",
      "rarity": "legendary",
      "shapePattern": "\n▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "addTags": [
            "projectile"
          ]
        }
      },
      "image": "彗射星核",
      "effectDescription": "☆位置的#[武器]具有$[投掷物]标签。",
      "description": "扔，都能扔。",
      "tags": [
        "magic"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.projectile99"
      }
    },
    "gale_twin_pendant": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "gale_twin_pendant",
      "name": "风祷双坠",
      "type": "accessory",
      "rarity": "legendary",
      "shapePattern": "\n□☆▣☆\n☆□▣□☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyPlayerStatusOnTrigger": [
            {
              "type": "vitality",
              "stacks": 2
            }
          ],
          "bonusMagicDamageFromPlayerStatus": {
            "statusType": "vitality",
            "includePendingStacks": true
          }
        }
      },
      "image": "风祷双坠",
      "effectDescription": "☆位置的#[武器]触发时：获得!{2}层![活力]，附加等同于![活力]层数的魔法伤害。",
      "description": "活力终于有点用了。",
      "tags": [
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "gale_staff",
        "biphasic_pendant"
      ]
    },
    "infusion_crystal_wheel": {
      "id": "infusion_crystal_wheel",
      "name": "注魔晶轮",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□□☆□\n◇□▣□◇\n□□☆□",
      "buffs": {
        "diamond": {
          "targetType": "weapon",
          "targetTag": "magic",
          "damageMultiplierFromSourceCounter": 0.05
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countBuffPointTypes": [
          "star"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-sky-300"
      },
      "image": "注魔晶轮",
      "effectDescription": "☆位置的物品触发时：计数${+1}。\n◇位置具有$[魔法]标签的#[武器]伤害增加等同于计数×!{5%}。",
      "description": "魔力注入！",
      "tags": [
        "magic"
      ]
    },
    "frenzy_emblem": {
      "id": "frenzy_emblem",
      "name": "狂暴纹章",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆☆☆\n☆▣☆\n☆☆☆",
      "image": "狂暴纹章",
      "effectDescription": "战斗开始时：获得${2}层![狂热]。\n☆位置每有一个#[武器]额外${+1}层。",
      "description": "🔥",
      "battleStartStatuses": [
        {
          "statusType": "frenzy",
          "baseStacks": 2,
          "buffBonusPerItem": 1,
          "buffTargetType": "weapon"
        }
      ]
    },
    "magic_emblem": {
      "id": "magic_emblem",
      "name": "魔法纹章",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n☆☆☆\n☆▣☆\n☆☆☆",
      "image": "魔法纹章",
      "effectDescription": "战斗开始时：获得${5}层![魔力]。\n☆位置每有一个#[武器]额外${+1}层。",
      "description": "💧",
      "battleStartStatuses": [
        {
          "statusType": "mana",
          "baseStacks": 5,
          "buffBonusPerItem": 1,
          "buffTargetType": "weapon"
        }
      ],
      "tags": [
        "magic"
      ]
    },
    "wind_emblem": {
      "id": "wind_emblem",
      "name": "疾风纹章",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n☆☆☆\n☆▣☆\n☆☆☆",
      "image": "疾风纹章",
      "effectDescription": "战斗开始时：获得${2}层![活力]。\n☆位置每有一个#[武器]额外${+1}层。",
      "description": "🌪",
      "battleStartStatuses": [
        {
          "statusType": "vitality",
          "baseStacks": 2,
          "buffBonusPerItem": 1,
          "buffTargetType": "weapon"
        }
      ]
    },
    "strength_emblem": {
      "id": "strength_emblem",
      "name": "力量纹章",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n☆☆☆\n☆▣☆\n☆☆☆",
      "image": "力量纹章",
      "effectDescription": "战斗开始时：获得${4}层![强力]。\n☆位置每有一个#[武器]额外${+2}层。",
      "description": "💪🏻",
      "battleStartStatuses": [
        {
          "statusType": "strength",
          "baseStacks": 4,
          "buffBonusPerItem": 2,
          "buffTargetType": "weapon"
        }
      ]
    },
    "battle_oath_charm": {
      "id": "battle_oath_charm",
      "name": "战誓护符",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 4,
          "applyPlayerStatus": [
            {
              "type": "strength",
              "stacks": 3
            }
          ]
        }
      },
      "image": "战誓护符",
      "effectDescription": "触发时：获得!{3}层![强力]。",
      "description": "战神附体。"
    },
    "charging_hourglass": {
      "id": "charging_hourglass",
      "name": "蓄势星盘",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "蓄势星盘",
      "effectDescription": "触发球转满一圈时：获得等同于该圈秒数的![强力]。",
      "description": "慢慢来，不要急。",
      "onLoopComplete": {
        "staminaCost": 4,
        "applyPlayerStatusFromLoopTime": [
          {
            "type": "strength"
          }
        ]
      }
    },
    "battle_anchor_charm": {
      "id": "battle_anchor_charm",
      "name": "誓锚星核",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□▣□\n☆□☆\n□☆□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "strengthBonusMultiplier": 2
        }
      },
      "image": "誓锚星核",
      "effectDescription": "☆位置的#[武器]触发时：![强力]状态的攻击加成!{翻倍}（无法叠加）。",
      "description": "双倍强力，双倍快乐。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "battle_oath_charm",
        "guardian_anchor"
      ],
      "triggerSoundEffect": "anchor"
    },
    "ember_hourglass": {
      "id": "ember_hourglass",
      "name": "烬轮熔炉",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "烬轮熔炉",
      "effectDescription": "触发球转满一圈时：获得等同于该圈秒数的![强力]，计数${+1}。\n计数达到${5}时：施加等同于![强力]层数的![灼烧]，![强力]层数减半，计数清空。",
      "description": "饭做好了吗？还有五圈。",
      "counterConfig": {
        "type": "battle",
        "maxCount": 5,
        "resetOnMax": true,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}/5",
        "color": "text-orange-300"
      },
      "triggerSoundEffect": "torch",
      "onLoopComplete": {
        "staminaCost": 4,
        "applyPlayerStatusFromLoopTime": [
          {
            "type": "strength"
          }
        ],
        "incrementOwnCounter": 1,
        "counterMaxEffects": [
          {
            "type": "apply_enemy_status_from_player_status",
            "enemyStatusType": "burn",
            "playerStatusType": "strength"
          },
          {
            "type": "halve_player_status",
            "statusType": "strength"
          }
        ]
      },
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "charging_hourglass",
        "embers"
      ]
    },
    "holy_emblem": {
      "id": "holy_emblem",
      "name": "神圣纹章",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n☆☆☆\n☆▣☆\n☆☆☆",
      "image": "神圣纹章",
      "effectDescription": "战斗开始时：获得${2}层![庇护]。\n☆位置每有一个#[武器]额外${+1}层。",
      "description": "🙏🏻",
      "battleStartStatuses": [
        {
          "statusType": "shelter",
          "baseStacks": 2,
          "buffBonusPerItem": 1,
          "buffTargetType": "weapon"
        }
      ]
    },
    "spore_buddy": {
      "id": "spore_buddy",
      "name": "孢孢",
      "type": "accessory",
      "rarity": "special",
      "shapePattern": "\n▣",
      "image": "孢孢",
      "effectDescription": "受到攻击时：有${（10 + 计数）%}的概率由孢孢承受攻击，并计数${+1}。\n计数满${20}时：变形成@[大孢孢]。",
      "description": "可可爱爱蘑菇人。",
      "noShop": true,
      "noDirectObtain": true,
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "fairy",
      "onHitAbsorb": {
        "maxCounter": 20,
        "baseChancePercent": 10,
        "chancePerCounter": 1,
        "incrementCounterOnAbsorb": 1
      },
      "transformations": [
        {
          "targetItemId": "big_spore_buddy",
          "condition": {
            "type": "persistent_count_at_least",
            "count": 20
          }
        }
      ],
      "initialPersistentCount": 0,
      "counterDisplay": {
        "template": "{count}/20",
        "color": "text-emerald-400"
      }
    },
    "big_spore_buddy": {
      "id": "big_spore_buddy",
      "name": "大孢孢",
      "type": "accessory",
      "rarity": "special",
      "shapePattern": "\n▣",
      "image": "大孢孢",
      "effectDescription": "受到攻击时：有${30%}的概率由孢孢承受攻击，并恢复所等同于攻击伤害的生命值。",
      "description": "独当一面蘑菇人。",
      "noShop": true,
      "noDirectObtain": true,
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "fairy",
      "onHitAbsorb": {
        "baseChancePercent": 30,
        "chancePerCounter": 0,
        "incrementCounterOnAbsorb": 0,
        "healPercentOfDamage": 100
      }
    },
    "healing_whetstone": {
      "id": "healing_whetstone",
      "name": "治愈磨刀石",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□□☆□\n□□☆□\n☆☆▣☆☆\n□□☆□\n□□☆□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "addDamage": 2,
          "healOnTrigger": 2
        }
      },
      "image": "治愈磨刀石",
      "effectDescription": "☆位置的#[武器]!{+2}攻击。\n☆位置的#[武器]触发时：恢复%{2}点生命。",
      "description": "能打能奶，谁不爱？",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "whetstone",
        "healing_stone"
      ]
    },
    "chocobo": {
      "id": "chocobo",
      "name": "咕咕鸟",
      "type": "accessory",
      "rarity": "special",
      "shapePattern": "\n◇◇☆▣\n◇◇▣▣\n◇◇▣▣\n□□◉◉",
      "triggerTypeEffects": {
        "circle": {
          "speedBoostDuration": 1000,
          "speedBoost": 0.3,
          "staminaCost": 5
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "noStaminaCost": true
        },
        "diamond": {
          "triggerChanceStatus": [
            {
              "chance": 20,
              "statusType": "frenzy",
              "stacks": 1
            }
          ]
        }
      },
      "image": "陆行鸟",
      "effectDescription": "触发时：球速增加${30%}，持续#{1}秒。\n☆位置的#[武器]触发时：不消耗耐力。\n◇位置的物品触发时：有${20%}概率获得!{1}层![狂热]。",
      "description": "肚肚..饿饿..",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "birdChirp",
      "noShop": true,
      "noDirectObtain": true
    },
    "corruption_seed": {
      "id": "corruption_seed",
      "name": "腐化之种",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n☆☆☆\n☆☆☆\n▣☆☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "poison",
          "poisonStacksDoubleOnTrigger": true
        }
      },
      "image": "腐化之种",
      "effectDescription": "☆位置的$[毒]#[武器]触发时：施加双倍![中毒]层数（无法叠加）。",
      "description": "剧毒加剧，毒上加毒。",
      "tags": [
        "poison"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "serpent_ring",
        "mandrake"
      ]
    },
    "venom_altar": {
      "id": "venom_altar",
      "name": "瘟毒祭坛",
      "type": "accessory",
      "rarity": "legendary",
      "shapePattern": "\n☆□☆\n□▣□\n◇□◇",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "convertDamageType": "poison",
          "convertDamageTypeOnlyFrom": "physical"
        },
        "diamond": {
          "targetType": "weapon",
          "convertDamageType": "poison",
          "convertDamageTypeOnlyFrom": "magic"
        }
      },
      "image": "瘟毒祭坛",
      "effectDescription": "☆位置的#[武器]造成伤害时：物理伤害转为中毒伤害。\n◇位置的#[武器]造成伤害时：魔法伤害转为中毒伤害。",
      "description": "听说你免疫物理、免疫魔法、免疫异常状态？",
      "tags": [
        "poison"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "corruption_seed",
        "mana_condenser",
        "dark_emblem"
      ]
    },
    "enchanting_altar": {
      "id": "enchanting_altar",
      "name": "附魔祭坛",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆☆☆\n☆☆☆\n□▣□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "convertDamageType": "magic"
        }
      },
      "image": "附魔祭坛",
      "effectDescription": "☆位置的#[武器]造成伤害时：物理伤害转为魔法伤害。",
      "description": "书+钻石+黑曜石。"
    },
    "dispel_altar": {
      "id": "dispel_altar",
      "name": "祛魔祭坛",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□▣□\n☆☆☆\n☆☆☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "convertDamageType": "physical"
        }
      },
      "image": "祛魔祭坛",
      "effectDescription": "☆位置的#[武器]造成伤害时：魔法伤害转为物理伤害。",
      "description": "法杖当锤子用。"
    },
    "blood_contract": {
      "id": "blood_contract",
      "name": "血之契约",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "☆☆▣☆☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "staminaToHpCost": 1
        }
      },
      "image": "血之契约",
      "effectDescription": "☆位置的#[武器]触发时：消耗生命值代替耐力消耗。",
      "description": "用生命在战斗。"
    },
    "magic_hat": {
      "id": "magic_hat",
      "name": "魔法帽",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□▣\n▣▣▣\n☆☆☆\n☆☆☆\n☆☆☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "triggerChanceStatus": [
            {
              "chance": 100,
              "statusType": "mana",
              "stacks": 2
            }
          ]
        }
      },
      "image": "魔法帽",
      "effectDescription": "☆位置的#[武器]触发时：获得!{2}层![魔力]。",
      "description": "魔法师必备物之一。",
      "tags": [
        "magic"
      ]
    },
    "lucky_coin": {
      "id": "lucky_coin",
      "name": "幸运币",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n▣",
      "onLoopComplete": {
        "applyRandomEffects": [
          {
            "target": "player",
            "type": "positive",
            "stacks": 2
          }
        ]
      },
      "image": "幸运币",
      "effectDescription": "触发球转满一圈时：获得!{2}层随机正面状态。",
      "description": "正面我赢，反面你输。"
    },
    "guardian_fairy": {
      "id": "guardian_fairy",
      "name": "守护小精灵",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n◉▣",
      "triggerTypeEffects": {
        "circle": {
          "removeRandomPlayerDebuff": 1,
          "staminaCost": 3
        }
      },
      "image": "守护小精灵",
      "effectDescription": "触发时：随机移除一个负面状态。",
      "description": "有你很安心。",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "fairy"
    },
    "healing_sprite": {
      "id": "healing_sprite",
      "name": "疗愈精灵",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "疗愈精灵",
      "effectDescription": "触发球转满一圈时：恢复!{4}点生命值。",
      "description": "跟着你转圈圈的小家伙。",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "fairy",
      "onLoopComplete": {
        "staminaCost": 3,
        "heal": 4
      }
    },
    "healing_angel": {
      "id": "healing_angel",
      "name": "治愈天使",
      "type": "accessory",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "healing_sprite",
        "healing_stone"
      ],
      "shapePattern": "\n▣\n▣",
      "image": "治愈天使",
      "effectDescription": "触发球转满一圈时：恢复%{4%}最大生命值。",
      "description": "天使光环。",
      "tags": [
        "creature"
      ],
      "onLoopComplete": {
        "staminaCost": 6,
        "healPercent": 4
      }
    },
    "evil_eye": {
      "id": "evil_eye",
      "name": "邪恶之眼",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "applyEnemyStatus": [
            {
              "type": "weak",
              "stacks": 2
            }
          ]
        }
      },
      "image": "邪恶之眼",
      "effectDescription": "触发时：给敌人施加${2}层![虚弱]。",
      "description": "盯谁谁倒霉。",
      "triggerSoundEffect": "bell",
      "triggerAnimation": "shake"
    },
    "mana_condenser": {
      "id": "mana_condenser",
      "name": "蓄魔水晶",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□☆□\n☆▣☆\n□☆□",
      "image": "蓄魔水晶",
      "effectDescription": "☆位置的物品每触发一次：计数${+1}。\n计数满${5}时：获得#{12}层![魔力]。",
      "description": "魔力硬盘。",
      "tags": [
        "magic"
      ],
      "counterConfig": {
        "type": "battle",
        "maxCount": 5,
        "resetOnMax": true,
        "onMaxEffects": [
          {
            "type": "apply_player_status",
            "statusType": "mana",
            "value": 12
          }
        ]
      }
    },
    "mana_siphon_ring": {
      "id": "mana_siphon_ring",
      "name": "魔力虹吸戒指",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "excludeTag": "magic",
          "triggerChanceStatus": [
            {
              "chance": 100,
              "statusType": "mana",
              "stacks": 2
            }
          ]
        }
      },
      "image": "魔力虹吸戒指",
      "effectDescription": "☆位置的非$[魔法]#[武器]触发时：获得!{2}层![魔力]。",
      "description": "手摇魔力充电宝。",
      "tags": [
        "magic"
      ]
    },
    "sacrificial_grimoire": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "sacrificial_grimoire",
      "name": "献祭魔典",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□☆☆\n□▣☆\n◉▣☆\n□☆☆",
      "triggerTypeEffects": {
        "circle": {
          "selfDamage": 5,
          "applyPlayerStatus": [
            {
              "type": "mana",
              "stacks": 3
            }
          ]
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "magic",
          "healOnTrigger": 4
        }
      },
      "image": "献祭魔典",
      "effectDescription": "触发时：消耗${5}点生命值，获得${3}层![魔力]。\n☆位置的$[魔法]#[武器]触发时：恢复%{4}点生命。",
      "description": "你是说，卖血换魔力，再消耗魔力补血？",
      "tags": [
        "magic"
      ]
    },
    "spell_circuit": {
      "id": "spell_circuit",
      "name": "咒术回路",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆□□□☆\n□☆□☆□\n□□▣□□\n□☆□☆□\n☆□□□☆",
      "image": "咒术回路",
      "effectDescription": "触发球转满一圈时：获得#{2}层![魔力]。\n☆位置每有一个$[魔法]额外${+1}层。",
      "description": "咒术回...",
      "tags": [
        "magic"
      ],
      "onLoopComplete": {
        "applyPlayerStatus": [
          {
            "type": "mana",
            "stacks": 2,
            "buffBonusPerItem": 1,
            "buffTargetTag": "magic"
          }
        ]
      }
    },
    "embers": {
      "id": "embers",
      "name": "余烬",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆☆\n▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyEnemyStatusOnTrigger": [
            {
              "type": "burn",
              "stacks": 1
            }
          ]
        }
      },
      "image": "余烬",
      "effectDescription": "☆位置的#[武器]触发时：施加!{1}层![灼烧]。",
      "description": "烫烫烫..."
    },
    "arcane_surge_loop": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "arcane_surge_loop",
      "name": "魔涌圣环",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n☆▣☆",
      "manaConsumeBuffTrigger": {
        "buffPointType": "star",
        "targetType": "weapon",
        "applyPlayerStatusByManaConsumed": {
          "type": "strength",
          "multiplier": 1
        }
      },
      "image": "魔涌圣环",
      "effectDescription": "☆位置的#[武器]消耗![魔力]时：获得等同于消耗值的![强力]。",
      "description": "魔力不散，化为锋芒。",
      "tags": [
        "magic"
      ]
    },
    "prayer_sight": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "prayer_sight",
      "name": "祈羽准星",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□□▣□□\n□☆▣☆□\n☆☆□☆☆\n□□☆□□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "ranged",
          "addDamage": 5
        }
      },
      "image": "祈羽准星",
      "effectDescription": "☆位置的$[远程]武器攻击${+5}。",
      "description": "祈祷射得准一点。",
      "tags": [
        "magic"
      ]
    },
    "winged_fairy": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "winged_fairy",
      "name": "羽翼精灵",
      "type": "accessory",
      "rarity": "legendary",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "prayer_sight",
        "guardian_fairy"
      ],
      "shapePattern": "\n☆▣☆\n☆▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "ranged",
          "addDamage": 6,
          "removeRandomPlayerDebuffOnTrigger": 1
        }
      },
      "image": "羽翼精灵",
      "effectDescription": "☆位置的$[远程]武器攻击${+6}。\n☆位置的$[远程]武器触发时：随机移除一个负面状态。",
      "description": "看起来有点高冷呢。",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "fairy"
    },
    "calamity_spirit": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "calamity_spirit",
      "name": "灾厄精灵",
      "type": "accessory",
      "rarity": "legendary",
      "shapePattern": "\n☆▣☆\n☆▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "ranged",
          "damageByEnemyCurrentHpPercentOnHit": 1,
          "damageByEnemyCurrentHpPercentOnHitDamageType": "magic"
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 9999,
        "resetOnMax": false,
        "countTargetTag": "ranged",
        "countBuffPointTypes": [
          "star"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-purple-300"
      },
      "image": "灾厄精灵",
      "effectDescription": "☆位置的$[远程]武器触发时：附加敌人${1%}当前生命值的$[魔法]伤害，计数${+1}。\n触发球转满一圈时：消耗!{2}层![魔力]，施加全体敌人等同于计数的随机负面状态，计数清空。",
      "description": "画个圈圈诅咒你。",
      "tags": [
        "magic",
        "creature"
      ],
      "triggerSoundEffect": "fairy",
      "onLoopComplete": {
        "manaCost": 2,
        "applyAllEnemiesRandomNegativeStatusFromOwnCounter": {
          "multiplier": 1
        },
        "clearOwnCounterAfterLoop": true
      },
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "winged_fairy",
        "hex_prism"
      ]
    },
    "sacred_tome": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "sacred_tome",
      "name": "圣典",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "manaCost": 2,
          "healPercent": 5
        }
      },
      "image": "圣典",
      "effectDescription": "触发时：恢复%{5%}最大生命值。",
      "description": "教堂有卖。",
      "tags": [
        "magic"
      ]
    },
    "oathlight_tome": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "oathlight_tome",
      "name": "誓光圣典",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□☆□\n□▣☆\n□▣☆\n□☆□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyPlayerStatusOnTrigger": [
            {
              "type": "strength",
              "stacks": 2
            }
          ],
          "healFromPlayerStatusOnTrigger": {
            "statusType": "strength"
          }
        }
      },
      "image": "誓光圣典",
      "effectDescription": "☆位置的#[武器]触发时：获得!{2}层![强力]，恢复等同于![强力]层数的生命值。",
      "description": "战斗型圣典。",
      "tags": [
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "sacred_tome",
        "battle_oath_charm"
      ]
    },
    "fire_salamander": {
      "id": "fire_salamander",
      "name": "火蜥蜴",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□☆□\n◉▣☆\n□☆□",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 4,
          "applyEnemyStatus": [
            {
              "type": "burn",
              "stacks": 2
            }
          ]
        }
      },
      "buffs": {
        "star": {
          "targetType": "defense",
          "selfApplyEnemyStatusOnHit": [
            {
              "type": "burn",
              "stacks": 2
            }
          ]
        }
      },
      "image": "火蜥蜴",
      "effectDescription": "触发时：给敌人施加${2}层![灼烧]。\n☆位置每有一个#[防具]额外增加${2}层![灼烧]。",
      "description": "在火焰中诞生的小家伙。",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "fireSalamander"
    },
    "guardian_anchor": {
      "id": "guardian_anchor",
      "name": "守护之锚",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "speedBoostDuration": 500,
          "speedBoost": -0.99,
          "applyPlayerStatus": [
            {
              "type": "armor",
              "stacks": 12
            }
          ],
          "staminaCost": 5
        }
      },
      "image": "守护之锚",
      "effectDescription": "触发时：球速${-99%}，持续#{0.5}秒，获得#{12}层![护甲]。",
      "description": "怎么不动了。",
      "triggerSoundEffect": "anchor"
    },
    "mana_doll": {
      "id": "mana_doll",
      "name": "魔力娃娃",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "魔力娃娃",
      "effectDescription": "战斗开始时：获得${4}层![魔力]。\n每隔#{4}秒：获得${4}层![魔力]。",
      "description": "法师最爱挂件之一。",
      "battleStartStatuses": [
        {
          "statusType": "mana",
          "baseStacks": 4
        }
      ],
      "battlePeriodicEffects": {
        "interval": 4,
        "effects": [
          {
            "target": "player",
            "type": "specific",
            "stacks": 4,
            "statusType": "mana"
          }
        ]
      },
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-blue-400"
      },
      "triggerAnimation": "vibrate",
      "tags": [
        "doll",
        "magic"
      ]
    },
    "blood_pact_doll": {
      "id": "blood_pact_doll",
      "name": "血契娃娃",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "血契娃娃",
      "effectDescription": "触发球转满一圈时：消耗${3}点生命值，获得#{8}层![护甲]。",
      "description": "净赚五甲，不亏。",
      "onLoopComplete": {
        "selfDamage": 3,
        "applyPlayerStatus": [
          {
            "type": "armor",
            "stacks": 8
          }
        ]
      },
      "triggerAnimation": "vibrate",
      "tags": [
        "doll"
      ]
    },
    "cleansing_doll": {
      "id": "cleansing_doll",
      "name": "祓厄娃娃",
      "type": "accessory",
      "rarity": "legendary",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "chant_doll",
        "guardian_fairy"
      ],
      "shapePattern": "\n▣\n▣",
      "image": "祓厄娃娃",
      "effectDescription": "触发球转满一圈时：随机移除一个负面状态。",
      "description": "下雨天貌似也有用。",
      "onLoopComplete": {
        "removeRandomPlayerDebuff": 1
      },
      "triggerAnimation": "vibrate",
      "tags": [
        "doll"
      ]
    },
    "puppet_doll": {
      "id": "puppet_doll",
      "name": "木偶娃娃",
      "type": "accessory",
      "rarity": "legendary",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "straw_doll",
        "exorcism_order"
      ],
      "shapePattern": "\n☆\n▣\n▣",
      "buffs": {
        "star": {
          "sealPriority": true
        }
      },
      "image": "木偶娃娃",
      "effectDescription": "☆位置的#[物品]总是优先被封印。（可应对会封印物品的敌人技能）",
      "description": "替身挡灾。",
      "triggerAnimation": "vibrate",
      "tags": [
        "doll"
      ]
    },
    "baby_fire_dragon": {
      "id": "baby_fire_dragon",
      "name": "小火龙",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n☆▣◉\n☆▣▣\n☆☆☆",
      "triggerPointOverrides": [
        {
          "fromX": 1,
          "fromY": 1,
          "fromSide": 0,
          "toX": 0,
          "toY": 0,
          "toSide": 1
        }
      ],
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 6,
          "applyAllEnemiesStatus": [
            {
              "type": "burn",
              "stacks": 3
            }
          ],
          "extraAllEnemiesStatusStacksPerBuff": {
            "buffPointType": "star",
            "buffTargetType": "defense",
            "statusType": "burn",
            "stacksPerItem": 2
          }
        }
      },
      "image": "小火龙",
      "effectDescription": "触发时：给全体敌人施加${3}层![灼烧]。\n☆位置每有一个#[防具]额外增加${2}层![灼烧]。",
      "description": "图鉴#4",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "fireSalamander",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "fire_salamander",
        "dragon_fruit"
      ]
    },
    "flame_dragon_egg": {
      "id": "flame_dragon_egg",
      "name": "炎龙蛋",
      "type": "accessory",
      "rarity": "special",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "炎龙蛋",
      "effectDescription": "触发球转满一圈时：施加全体敌人!{1}层![灼烧]，计数${+1}。\n计数满${50}时：变形成@[炎龙]。",
      "description": "这么烫的蛋不会自己熟了吧。",
      "tags": [
        "creature"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "onLoopComplete": {
        "applyAllEnemiesStatus": [
          {
            "type": "burn",
            "stacks": 1
          }
        ],
        "incrementOwnCounter": 1
      },
      "transformations": [
        {
          "targetItemId": "flame_dragon",
          "condition": {
            "type": "persistent_count_at_least",
            "count": 50
          }
        }
      ],
      "initialPersistentCount": 0,
      "maxPersistentCount": 50,
      "counterConfig": {
        "type": "persistent",
        "displayMode": "current_over_max",
        "maxCount": 50,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}/50",
        "color": "text-orange-400"
      },
      "triggerSoundEffect": "fireSalamander"
    },
    "frost_dragon_egg": {
      "id": "frost_dragon_egg",
      "name": "霜龙蛋",
      "type": "accessory",
      "rarity": "special",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "霜龙蛋",
      "effectDescription": "触发球转满一圈时：施加全体敌人!{1}层![霜冻]，计数${+1}。\n计数满${50}时：变形成@[霜龙]。",
      "description": "冷冰冰的蛋。",
      "tags": [
        "creature"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "onLoopComplete": {
        "applyAllEnemiesStatus": [
          {
            "type": "frost",
            "stacks": 1
          }
        ],
        "incrementOwnCounter": 1
      },
      "transformations": [
        {
          "targetItemId": "frost_dragon",
          "condition": {
            "type": "persistent_count_at_least",
            "count": 50
          }
        }
      ],
      "initialPersistentCount": 0,
      "maxPersistentCount": 50,
      "counterConfig": {
        "type": "persistent",
        "displayMode": "current_over_max",
        "maxCount": 50,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}/50",
        "color": "text-sky-300"
      },
      "triggerSoundEffect": "iceMagic"
    },
    "decay_dragon_egg": {
      "id": "decay_dragon_egg",
      "name": "腐龙蛋",
      "type": "accessory",
      "rarity": "special",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "腐龙蛋",
      "effectDescription": "触发球转满一圈时：施加全体敌人!{1}层![中毒]，计数${+1}。\n计数满${50}时：变形成@[腐龙]。",
      "description": "现在还能弃养吗？",
      "tags": [
        "creature",
        "poison"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "onLoopComplete": {
        "applyAllEnemiesStatus": [
          {
            "type": "poison",
            "stacks": 1
          }
        ],
        "incrementOwnCounter": 1
      },
      "transformations": [
        {
          "targetItemId": "decay_dragon",
          "condition": {
            "type": "persistent_count_at_least",
            "count": 50
          }
        }
      ],
      "initialPersistentCount": 0,
      "maxPersistentCount": 50,
      "counterConfig": {
        "type": "persistent",
        "displayMode": "current_over_max",
        "maxCount": 50,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}/50",
        "color": "text-lime-400"
      },
      "triggerSoundEffect": "spider"
    },
    "mandrake": {
      "id": "mandrake",
      "name": "曼德拉草",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 4,
          "applyRandomEnemyStatus": [
            {
              "type": "weak",
              "stacks": 1
            },
            {
              "type": "slow",
              "stacks": 1
            },
            {
              "type": "vulnerable",
              "stacks": 1
            }
          ]
        }
      },
      "image": "曼德拉草",
      "effectDescription": "触发时：给随机敌人施加%{1}层![虚弱]、%{1}层![凝滞]、%{1}层![易伤]。",
      "description": "传说拔出时会尖叫的神秘植物。",
      "tags": [
        "creature"
      ]
    },
    "sand_worm": {
      "id": "sand_worm",
      "name": "沙虫",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□◉◉◉\n☆▣▣▣☆",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 2,
          "speedBoostDuration": 2000,
          "speedBoost": 0.2
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "restoreStaminaPercent": 10
        }
      },
      "image": "沙虫",
      "effectDescription": "触发时：球速增加${20%}，持续#{2}秒。\n☆位置的#[武器]触发时：恢复%{10%}耐力。",
      "description": "沙丘片场来的。",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "sandWorm"
    },
    "frost_sprite": {
      "id": "frost_sprite",
      "name": "霜灵",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "applyAllEnemiesStatus": [
            {
              "type": "frost",
              "stacks": 3
            }
          ],
          "applyPlayerStatus": [
            {
              "type": "frost",
              "stacks": 1
            }
          ]
        }
      },
      "image": "霜灵",
      "effectDescription": "触发时：施加全体敌人!{3}层![霜冻]，自身获得@{1}层![霜冻]。",
      "description": "冷冷冷冷。",
      "tags": [
        "creature"
      ]
    },
    "ice_spirit": {
      "id": "ice_spirit",
      "name": "冰之精灵",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□□◉\n☆□▣□☆\n□☆□☆\n□□☆",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "applyAllEnemiesStatus": [
            {
              "type": "frost",
              "stacks": 3
            }
          ],
          "extraAllEnemiesStatusStacksPerBuff": {
            "buffPointType": "star",
            "buffTargetType": "weapon",
            "statusType": "frost",
            "stacksPerItem": 1
          }
        }
      },
      "onLoopComplete": {
        "staminaCost": 5,
        "applyAllEnemiesStatus": [
          {
            "type": "frost",
            "stacks": 3
          }
        ],
        "extraAllEnemiesStatusStacksPerBuff": {
          "buffPointType": "star",
          "buffTargetType": "weapon",
          "statusType": "frost",
          "stacksPerItem": 1
        }
      },
      "image": "冰之精灵",
      "effectDescription": "触发时：施加全体敌人!{3}层![霜冻]。\n☆位置每有一个#[武器]，层数${+1}。\n触发球转满一圈时：也会触发。",
      "description": "哇，一圈触发两次。",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "iceMagic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "frost_sprite",
        "frost_orb"
      ]
    },
    "heal_block_emblem": {
      "id": "heal_block_emblem",
      "name": "禁疗纹章",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n☆☆☆\n☆▣☆\n☆☆☆",
      "image": "禁疗纹章",
      "effectDescription": "战斗开始时：全体敌人获得${2}层![禁疗]。\n☆位置每有一个#[武器]额外${+1}层。",
      "description": "🚫",
      "battleStartEnemyStatuses": [
        {
          "statusType": "heal_block",
          "baseStacks": 2,
          "buffBonusPerItem": 1,
          "buffTargetType": "weapon"
        }
      ]
    },
    "decay_tentacle": {
      "id": "decay_tentacle",
      "name": "腐蚀触手",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "applyAllEnemiesStatus": [
            {
              "type": "heal_block",
              "stacks": 2
            }
          ]
        }
      },
      "image": "腐蚀触手",
      "effectDescription": "触发时：施加全体敌人!{2}层![禁疗]。",
      "description": "噫！",
      "tags": []
    },
    "wind_crystal": {
      "id": "wind_crystal",
      "name": "风之结晶",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "restoreStamina": 5
        }
      },
      "image": "风之结晶",
      "effectDescription": "触发时：恢复!{5}耐力。",
      "description": "风力发电。",
      "triggerSoundEffect": "wind"
    },
    "vitality_charm": {
      "id": "vitality_charm",
      "name": "活力护符",
      "type": "accessory",
      "rarity": "rare",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "wind_crystal",
        "healing_stone"
      ],
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "restoreStamina": 8,
          "heal": 3
        }
      },
      "image": "活力护符",
      "effectDescription": "触发时：恢复!{8}耐力和%{3}点生命值。",
      "description": "活力充沛。",
      "triggerSoundEffect": "wind"
    },
    "windborne_charm": {
      "id": "windborne_charm",
      "name": "风行护符",
      "type": "accessory",
      "rarity": "epic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "vitality_charm",
        "wind_emblem"
      ],
      "shapePattern": "\n◉\n▣",
      "triggerTypeEffects": {
        "circle": {
          "restoreStamina": 12,
          "heal": 5,
          "applyPlayerStatus": [
            {
              "type": "vitality",
              "stacks": 1
            }
          ]
        }
      },
      "image": "风行护符",
      "effectDescription": "触发时：恢复!{12}耐力、%{5}点生命值、获得!{1}层![活力]。",
      "description": "生生不息。",
      "triggerSoundEffect": "wind"
    },
    "war_drum": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "war_drum",
      "name": "战鼓",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□□☆☆\n◇◇▣▣◇◇\n◇◇▣▣◇◇\n□□☆☆□",
      "buffs": {
        "star": {
          "targetTag": "melee",
          "damageMultiplier": 1.2,
          "damageMultiplierPerDiamondItem": 0.1
        },
        "diamond": {
          "targetType": "accessory"
        }
      },
      "image": "战鼓",
      "effectDescription": "☆位置的$[近战]武器伤害增加${20%}。\n◇位置每有一个#[配饰]额外增加${10%}。",
      "description": "士气如虹。",
      "tags": []
    },
    "whetstone_buckle": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "whetstone_buckle",
      "name": "刃徽",
      "type": "accessory",
      "rarity": "common",
      "shapePattern": "\n□□☆\n□☆□☆\n☆□▣□☆\n□☆□☆\n□□☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "melee",
          "addDamageFromSourceCounter": 1
        }
      },
      "counterFromBuffTargets": {
        "buffPointType": "star",
        "targetType": "weapon",
        "targetTag": "melee",
        "countPerItem": 1
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-stone-200"
      },
      "image": "刃徽",
      "effectDescription": "☆位置每有一个$[近战]武器，计数${+1}。\n☆位置的$[近战]武器攻击增加等同于计数。",
      "description": "武器越多，攻击越高。",
      "tags": []
    },
    "lucky_whetstone_buckle": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "lucky_whetstone_buckle",
      "name": "寻隙锋扣",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆☆▣☆☆\n□☆☆☆\n□□☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "melee",
          "addDamageFromSourceCounter": 1,
          "addCritRate": 20
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countTargetType": "weapon",
        "countTargetTag": "melee",
        "countBuffPointTypes": [
          "star"
        ],
        "countOnCrit": true,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-emerald-200"
      },
      "image": "寻隙锋扣",
      "effectDescription": "☆位置的$[近战]武器${+20%}暴击率。\n☆位置的$[近战]武器暴击时：计数${+1}。\n☆位置的$[近战]武器攻击增加等同于计数。",
      "description": "不破不立。",
      "tags": [],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "whetstone_buckle",
        "four_leaf_clover"
      ]
    },
    "imperial_guard_bracer": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "imperial_guard_bracer",
      "name": "禁军臂章",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□☆☆\n☆▣☆\n□☆",
      "buffs": {
        "star": {
          "targetType": "weapon"
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countTargetType": "weapon",
        "countBuffPointTypes": [
          "star"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-rose-300"
      },
      "triggerTypeEffects": {
        "self": {
          "onPlayerHit": true,
          "triggerSource": [
            "enemy_attack"
          ],
          "applyPlayerStatusFromOwnCounter": [
            {
              "type": "armor",
              "multiplier": 1
            },
            {
              "type": "thorns",
              "multiplier": 1
            }
          ]
        }
      },
      "image": "禁军臂章",
      "effectDescription": "☆位置的#[武器]触发时：计数${+1}。\n受到攻击时：获得等同于计数的![护甲]和![荆棘]。",
      "description": "以攻养守，以刺还刺。",
      "tags": [],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "bladeguard_badge",
        "rose_brooch"
      ]
    },
    "battlefury_armlet": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "battlefury_armlet",
      "name": "奋战臂环",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆☆☆\n□▣□\n☆☆☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyPlayerStatusOnTrigger": [
            {
              "type": "strength",
              "stacks": 1
            }
          ],
          "applyPlayerStatusOnTriggerByTargetTag": [
            {
              "targetTag": "melee",
              "type": "strength",
              "stacks": 1
            }
          ]
        }
      },
      "image": "奋战臂环",
      "effectDescription": "☆位置的#[武器]触发时：获得!{1}层![强力]；若其具有$[近战]标签，额外获得!{1}层![强力]。",
      "description": "别怪我下手没轻没重。",
      "tags": []
    },
    "momentum_pendant_ring": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "momentum_pendant_ring",
      "name": "胜势坠环",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□◉\n□▣\n☆☆☆\n☆☆☆",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 4,
          "applyPlayerStatusFromOwnCounter": [
            {
              "type": "strength",
              "multiplier": 1
            }
          ],
          "clearOwnCounterOnTrigger": true
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyPlayerStatusOnTrigger": [
            {
              "type": "strength",
              "stacks": 2
            }
          ]
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countTargetType": "weapon",
        "countBuffPointTypes": [
          "star"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-red-300"
      },
      "image": "胜势坠环",
      "effectDescription": "☆位置的#[武器]触发时：获得!{2}层![强力]，计数${+1}。\n触发时：获得等同于计数的![强力]，计数清空。",
      "description": "强力体系启动。",
      "tags": [],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "battle_oath_charm",
        "battlefury_armlet"
      ]
    },
    "war_banner": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "war_banner",
      "name": "战旗",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n☆☆▣▣☆☆\n☆☆▣▣☆☆\n☆☆▣▣☆☆",
      "buffs": {
        "star": {
          "targetTag": "melee",
          "damageMultiplierPerStarItem": 0.2,
          "frenzyChancePerStarItem": 10
        }
      },
      "image": "战旗",
      "effectDescription": "☆位置每有一个$[近战]武器，计数${+1}。\n☆位置的$[近战]武器触发时：有（计数×${10%}）概率获得![狂热]。\n☆位置的$[近战]武器伤害增加（计数×${20%}）。",
      "description": "旗帜所向，锐不可当。",
      "tags": [],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "war_drum",
        "frenzy_gem"
      ]
    },
    "shadow_bracer": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "shadow_bracer",
      "name": "影刃护腕",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□☆▣□☆\n☆□▣☆",
      "buffs": {
        "star": {
          "targetTag": "hidden_weapon",
          "addDamage": 3,
          "addCritRate": 15
        }
      },
      "image": "影刃护腕",
      "effectDescription": "☆位置的$[暗器]${+3}伤害，${+15%}暴击率。",
      "description": "暗器不暗器无所谓，主要是我手里有。"
    },
    "shadow_blade_pivot": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "shadow_blade_pivot",
      "name": "影刃枢纽",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□□□☆\n□□☆☆☆\n□◇▣☆\n◇◇◇□\n□◇",
      "buffs": {
        "diamond": {
          "targetTag": "hidden_weapon",
          "addDamageFromSourceCounter": 1
        }
      },
      "counterFromBuffTargets": {
        "buffPointType": "star",
        "targetType": "accessory",
        "countPerItem": 2
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-violet-300"
      },
      "image": "影刃枢纽",
      "effectDescription": "☆位置每有一个#[配饰]，计数${+2}。\n◇位置的$[暗器]攻击增加等同于计数。",
      "description": "挂件越多伤害越高。"
    },
    "gap_carving_eye": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "gap_carving_eye",
      "name": "剜隙魔眼",
      "type": "accessory",
      "rarity": "epic",
      "shapePattern": "\n□◇\n◇▣☆☆☆\n□◇",
      "buffs": {
        "diamond": {
          "targetTag": "hidden_weapon",
          "addDamageFromSourceCounter": 1
        }
      },
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "countBuffPointTypes": [
          "star"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-rose-300"
      },
      "image": "剜隙魔眼",
      "effectDescription": "☆位置的物品触发时：计数${+1}。\n◇位置的$[暗器]攻击增加等同于计数。",
      "description": "以暴制暴。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "shadow_blade_pivot",
        "evil_eye"
      ]
    },
    "weakpoint_mark": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "weakpoint_mark",
      "name": "破绽印记",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n□☆\n☆▣☆\n□☆",
      "buffs": {
        "star": {
          "targetTag": "hidden_weapon",
          "applyEnemyStatusOnHit": [
            {
              "type": "vulnerable",
              "stacks": 2
            }
          ]
        }
      },
      "image": "破绽印记",
      "effectDescription": "☆位置的$[暗器]击中敌人时：施加!{2}层![易伤]。",
      "description": "弱点无处可藏。"
    },
    "balance_fang": {
      "id": "balance_fang",
      "name": "均衡之牙",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n◉\n▣\n▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 5,
          "balanceStatusEffect": {
            "statusA": "burn",
            "statusB": "frost",
            "stacksWhenALess": [
              {
                "type": "burn",
                "stacks": 2
              }
            ],
            "stacksWhenAMore": [
              {
                "type": "frost",
                "stacks": 2
              }
            ],
            "stacksWhenEqual": [
              {
                "type": "burn",
                "stacks": 1
              },
              {
                "type": "frost",
                "stacks": 1
              }
            ]
          }
        }
      },
      "image": "均衡之牙",
      "effectDescription": "触发时：\n敌人![灼烧] < ![霜冻]时：施加!{2}层![灼烧]。\n敌人![灼烧] > ![霜冻]时：施加!{2}层![霜冻]。\n否则施加!{1}层![灼烧]和!{1}层![霜冻]。",
      "description": "万物皆需均衡。",
      "triggerSoundEffect": "hiHat"
    },
    "frost_pendant": {
      "id": "frost_pendant",
      "name": "冰霜坠饰",
      "type": "accessory",
      "rarity": "rare",
      "shapePattern": "\n☆\n☆\n▣\n▣\n☆\n☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "applyEnemyStatusOnHit": [
            {
              "type": "frost",
              "stacks": 1
            }
          ]
        }
      },
      "image": "冰霜坠饰",
      "effectDescription": "☆位置的#[武器]击中敌人时：施加!{1}层![霜冻]。",
      "description": "（心寒）",
      "triggerAnimation": "shake",
      "triggerSoundEffect": "bell"
    }
  },
  "MediumItems": {
    "short_bow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "short_bow",
      "name": "短弓",
      "type": "medium",
      "rarity": "common",
      "shapePattern": "\n□◉\n☆▣\n☆▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true
        }
      },
      "image": "短弓",
      "effectDescription": "触发时：触发☆位置的$[投掷物]#[武器]。",
      "description": "短小精悍！",
      "tags": [
        "ranged"
      ],
      "triggerSoundEffect": "bow"
    },
    "hunting_trap": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "hunting_trap",
      "name": "狩猎陷阱",
      "type": "medium",
      "rarity": "rare",
      "shapePattern": "\n☆▣▣☆\n□☆☆",
      "triggerTypeEffects": {
        "self": {
          "onPlayerHit": true,
          "triggerSource": [
            "enemy_attack"
          ]
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true
        }
      },
      "image": "狩猎陷阱",
      "effectDescription": "被敌人攻击时触发：触发☆位置的$[投掷物]#[武器]攻击该敌人。",
      "description": "你过来啊。",
      "tags": [
        "ranged"
      ],
      "triggerSoundEffect": "bow"
    },
    "calamity_shortbow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "calamity_shortbow",
      "name": "灾厄短弓",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n□◉\n☆▣\n☆▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "applyRandomNegativeStatusOnHit": 2
        }
      },
      "image": "灾厄短弓",
      "effectDescription": "触发时：触发☆位置的$[投掷物]#[武器]（攻击会施加!{2}层随机负面状态）。",
      "description": "这箭射出去会有什么后果？",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "short_bow",
        "omen_badge"
      ],
      "triggerSoundEffect": "bow"
    },
    "thunderbound_trap": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "thunderbound_trap",
      "name": "雷缚陷阱",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n☆▣▣☆\n□☆☆",
      "triggerTypeEffects": {
        "self": {
          "onPlayerHit": true,
          "triggerSource": [
            "enemy_attack"
          ]
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "applyEnemyStatusOnHit": [
            {
              "type": "vulnerable",
              "stacks": 2
            },
            {
              "type": "slow",
              "stacks": 2
            }
          ]
        }
      },
      "image": "雷缚陷阱",
      "effectDescription": "被敌人攻击时触发：触发☆位置的$[投掷物]#[武器]攻击该敌人（攻击施加!{2}层![易伤]和!{2}层![凝滞]）。",
      "description": "电到怀疑人生。",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "hunting_trap",
        "lightning_ball"
      ],
      "triggerSoundEffect": "bow"
    },
    "thunderbane_trap": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "thunderbane_trap",
      "name": "天罗",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "\n☆▣▣☆\n□☆☆",
      "triggerTypeEffects": {
        "self": {
          "onPlayerHit": true,
          "triggerSource": [
            "enemy_attack"
          ]
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "extraTriggerCountPerEnemyNegativeStatus": 1
        }
      },
      "image": "天罗",
      "effectDescription": "被敌人攻击时触发：触发☆位置的$[投掷物]#[武器]攻击该敌人，敌人每有一种不同负面状态，额外触发!{1}次。",
      "description": "天罗地网，无处可逃。",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "thunderbound_trap",
        "calamity_shortbow"
      ],
      "triggerSoundEffect": "bow"
    },
    "naughty_fairy": {
      "id": "naughty_fairy",
      "name": "淘气妖精",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n☆▣◉\n☆▣",
      "triggerTypeEffects": {
        "circle": {
          "staminaCost": 4
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "randomTriggerTarget": [
            {
              "times": 0,
              "chance": 40
            },
            {
              "times": 1,
              "chance": 30
            },
            {
              "times": 2,
              "chance": 20
            },
            {
              "times": 3,
              "chance": 10
            }
          ]
        }
      },
      "image": "淘气妖精",
      "effectDescription": "触发时：☆位置的#[武器]有\n·${40%}概率不触发；\n·${30%}概率触发!{1}次；\n·${20%}概率触发!{2}次；\n·${10%}概率触发!{3}次。",
      "description": "嘻嘻，猜猜我心情好不好？",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "playful"
    },
    "orbit_hummingbird": {
      "id": "orbit_hummingbird",
      "name": "投球鼠",
      "type": "medium",
      "rarity": "rare",
      "shapePattern": "\n▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true
        }
      },
      "image": "投球鼠",
      "effectDescription": "触发球转满一圈时：触发☆位置的$[投掷物]#[武器]。",
      "description": "也是遛狗的好帮手",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "mouse",
      "onLoopComplete": {
        "triggerStarTargets": 1,
        "staminaCost": 3
      }
    },
    "squirrel_archer": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "squirrel_archer",
      "name": "松鼠射手",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n◇◇▣▣☆\n◇◇▣▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true
        },
        "diamond": {
          "targetType": "accessory"
        }
      },
      "image": "松鼠射手",
      "effectDescription": "每隔#{3}秒：触发☆位置的$[投掷物]#[武器]。\n◇位置每有一个#[配饰]，间隔降低#{0.5}秒。",
      "description": "每天工资：松果*3",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "bow",
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-amber-300"
      },
      "battlePeriodicEffects": {
        "interval": 3,
        "staminaCost": 5,
        "intervalReductionPerBuff": {
          "buffPointType": "diamond",
          "targetType": "accessory",
          "secondsPerItem": 0.5
        },
        "triggerBuffTargets": true,
        "effects": []
      }
    },
    "mana_catalyst": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "mana_catalyst",
      "name": "魔力触媒",
      "type": "medium",
      "rarity": "common",
      "shapePattern": "☆▣◉",
      "triggerTypeEffects": {
        "circle": {
          "manaCost": 1
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "magic",
          "triggerTarget": true
        }
      },
      "image": "魔力触媒",
      "effectDescription": "触发时：触发☆位置的$[魔法]#[武器]。",
      "description": "魔法永不为奴。",
      "tags": [
        "magic"
      ]
    },
    "prayerlight_conduit": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "prayerlight_conduit",
      "name": "祈辉导环",
      "type": "medium",
      "rarity": "rare",
      "shapePattern": "\n☆\n☆\n▣\n▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "magic",
          "triggerTarget": true
        }
      },
      "manaConsumeBuffTrigger": {
        "buffPointType": "star",
        "targetType": "weapon",
        "applyPlayerStatusByManaConsumed": {
          "type": "armor",
          "multiplier": 5
        }
      },
      "image": "祈辉导环",
      "effectDescription": "触发球转满一圈时：触发☆位置的$[魔法]#[武器]。\n☆位置的#[武器]消耗![魔力]时：获得消耗值×#{5}的![护甲]。",
      "description": "AT 立场展开。",
      "tags": [
        "magic"
      ],
      "triggerSoundEffect": "magic",
      "onLoopComplete": {
        "triggerStarTargets": 1
      },
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "mana_catalyst",
        "prayerlight_spaulder"
      ]
    },
    "blade_medium": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "blade_medium",
      "name": "刃媒",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n▣\n▣\n☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "melee",
          "triggerTarget": true
        }
      },
      "image": "刃媒",
      "effectDescription": "触发球转满一圈时：触发☆位置的$[近战]武器。",
      "description": "锋芒毕露。",
      "tags": [
        "magic"
      ],
      "triggerSoundEffect": "magic",
      "onLoopComplete": {
        "triggerStarTargets": 1,
        "manaCost": 2
      },
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "mana_catalyst",
        "battle_oath_charm"
      ]
    },
    "hex_prism": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "hex_prism",
      "name": "厄咒棱仪",
      "type": "medium",
      "rarity": "rare",
      "shapePattern": "\n☆☆◇\n☆▣▣◉\n☆☆◇",
      "triggerTypeEffects": {
        "circle": {
          "manaCost": 2,
          "applyRandomNegativeStatusFromOwnCounter": {
            "multiplier": 1
          }
        }
      },
      "buffs": {
        "diamond": {
          "targetType": "weapon",
          "targetTag": "magic",
          "triggerTarget": true
        }
      },
      "counterFromBuffTargets": {
        "buffPointType": "star",
        "targetType": "accessory",
        "countPerItem": 1
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-purple-300"
      },
      "image": "厄咒棱仪",
      "effectDescription": "☆位置每有一个#[配饰]，计数${+1}。\n触发时：触发◇位置的$[魔法]#[武器]。施加等同于计数的随机负面状态。",
      "description": "魔法与厄运的交织。",
      "tags": [
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "mana_catalyst",
        "dark_emblem"
      ]
    },
    "blood_rite_catalyst": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "blood_rite_catalyst",
      "name": "血祭触媒",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n□◇◇\n□▣▣◉\n□☆☆\n□☆☆\n□☆☆",
      "triggerTypeEffects": {
        "circle": {
          "healPercentFromOwnCounter": {
            "multiplier": 1
          },
          "applyPlayerStatusFromOwnCounter": [
            {
              "type": "mana",
              "multiplier": 1
            }
          ]
        }
      },
      "buffs": {
        "diamond": {
          "targetType": "weapon",
          "targetTag": "magic",
          "triggerTarget": true
        }
      },
      "counterFromBuffTargets": {
        "buffPointType": "star",
        "targetType": "accessory",
        "countPerItem": 1
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-red-300"
      },
      "image": "血祭触媒",
      "effectDescription": "☆位置每有一个#[配饰]，计数${+1}。\n触发时：触发◇位置的$[魔法]#[武器]，恢复（计数×%{1%}）最大生命值，并获得等同于计数的![魔力]。",
      "description": "献祭是神对信徒的馈赠。",
      "tags": [
        "magic"
      ],
      "triggerSoundEffect": "magic",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "mana_catalyst",
        "sacrificial_grimoire"
      ]
    },
    "ratatouille_king": {
      "id": "ratatouille_king",
      "name": "料理鼠王",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "addDamageFromSourcePersistentCount": 1
        }
      },
      "image": "料理鼠王",
      "effectDescription": "触发球转满一圈时：触发☆位置的$[投掷物]#[武器]。\n每使用过一个水果，伤害${+1}。",
      "description": "触发方式：在你头上扯你头发。",
      "tags": [
        "creature"
      ],
      "triggerSoundEffect": "mouse",
      "syncFruitUsedCount": true,
      "counterDisplay": {
        "template": "{count}",
        "color": "text-orange-300"
      },
      "initialPersistentCount": 0,
      "onLoopComplete": {
        "triggerStarTargets": 1,
        "staminaCost": 3
      },
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "orbit_hummingbird",
        "pineapple",
        "lemon"
      ]
    },
    "puppet_stage": {
      "id": "puppet_stage",
      "name": "百偶戏台",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "\n□☆\n◇▣◇\n◇▣◇\n□◉□",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "triggerTarget": true,
          "baseTriggerCount": 0,
          "extraTriggerCountPerDiamondItem": 1
        },
        "diamond": {
          "targetTag": "doll"
        }
      },
      "image": "百偶戏台",
      "effectDescription": "触发时：◇位置每有一个$[娃娃]，触发☆位置的#[武器]!{1}次。",
      "description": "演出开始。",
      "triggerSoundEffect": "drip"
    },
    "mana_amplifier": {
      "id": "mana_amplifier",
      "name": "魔力增幅器",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "☆▣▣◉",
      "triggerTypeEffects": {
        "circle": {
          "manaCost": 5
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "randomTriggerTarget": [
            {
              "times": 3,
              "chance": 100
            }
          ]
        }
      },
      "tags": [
        "magic"
      ],
      "image": "魔力增幅器",
      "effectDescription": "触发时：消耗!{5}层![魔力]，☆位置的#[武器]立即触发!{3}次。",
      "description": "魔法改变生活。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "warp_device",
        "spell_circuit"
      ]
    },
    "echo_bow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "echo_bow",
      "name": "回音之弓",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n☆▣\n☆▣◉\n☆▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "randomTriggerTarget": [
            {
              "times": 2,
              "chance": 100
            }
          ]
        }
      },
      "image": "回音之弓",
      "effectDescription": "触发时：☆位置的$[投掷物]#[武器]立即触发!{2}次。",
      "description": "每一箭都有回响。",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "long_range_bow",
        "resonance_charm"
      ],
      "triggerSoundEffect": "bow"
    },
    "slingshot": {
      "id": "slingshot",
      "name": "弹弓",
      "type": "medium",
      "rarity": "common",
      "shapePattern": "◉▣▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "applyEnemyStatusOnHit": [
            {
              "type": "vulnerable",
              "stacks": 2
            }
          ]
        }
      },
      "image": "弹弓",
      "effectDescription": "触发时：触发☆位置的$[投掷物]#[武器]。\n击中敌人时：施加${2}层![易伤]。",
      "description": "小小弹弓，大大破绽。",
      "tags": [
        "ranged"
      ],
      "triggerSoundEffect": "slingshot"
    },
    "blood_string": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "blood_string",
      "name": "噬血弦",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n□◉\n☆▣\n☆▣",
      "triggerTypeEffects": {
        "circle": {
          "selfDamagePercent": 2
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "randomTriggerTarget": [
            {
              "times": 2,
              "chance": 100
            }
          ]
        }
      },
      "image": "噬血弦",
      "effectDescription": "触发时：消耗${2%}最大生命值，☆位置的$[投掷物]#[武器]立即触发!{2}次。",
      "description": "以血为弦，以命为弓。",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "short_bow",
        "blood_stone"
      ],
      "triggerSoundEffect": "bow"
    },
    "long_range_bow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "long_range_bow",
      "name": "远射弓",
      "type": "medium",
      "rarity": "rare",
      "shapePattern": "\n□☆□▣\n☆□□▣◉\n□☆□▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true
        }
      },
      "image": "远射弓",
      "effectDescription": "触发时：触发☆位置的$[投掷物]#[武器]。",
      "description": "百步穿杨。",
      "tags": [
        "ranged"
      ],
      "triggerSoundEffect": "bow"
    },
    "brute_force_greatbow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "brute_force_greatbow",
      "name": "蛮力大弓",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n□□◉\n☆□▣\n□☆▣\n☆□▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "playerStatusGainPercentOfDamageDealt": [
            {
              "type": "strength",
              "percent": 20
            }
          ]
        }
      },
      "image": "蛮力大弓",
      "effectDescription": "触发时：触发☆位置的$[投掷物]#[武器]，获得实际造成伤害值%{20%}的![强力]。",
      "description": "没力气就别玩弓了。",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "long_range_bow",
        "battle_oath_charm"
      ],
      "triggerSoundEffect": "bow"
    },
    "abyssal_tendril_bow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "abyssal_tendril_bow",
      "name": "深渊触弓",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "\n□□□◉\n□☆□▣□◇\n☆□□▣□□◇\n□☆□▣□◇",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "extraTriggerCountPerDiamondItem": 1
        },
        "diamond": {
          "targetTag": "creature"
        }
      },
      "image": "深渊触弓",
      "effectDescription": "触发时：触发☆位置的$[投掷物]#[武器]。◇位置每有一个#[生物]，额外触发!{1}次。",
      "description": "你不需要动，触手会帮你搞定。",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "long_range_bow",
        "decay_tentacle"
      ],
      "triggerSoundEffect": "bow"
    },
    "synchronous_coordinator": {
      "id": "synchronous_coordinator",
      "name": "同频协调器",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "\n□□▣□☆\n◇□▣□☆\n□□▣□☆",
      "buffs": {
        "diamond": {
          "targetType": "weapon",
          "triggerTarget": true
        }
      },
      "image": "同频协调器",
      "effectDescription": "☆位置的#[武器]由触发球触发时：计数${+1}。\n触发球转满一圈时：触发◇位置的#[武器]，触发次数等同于计数（触发后计数清零）。",
      "description": "同步率 100%",
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 9999,
        "resetOnMax": false,
        "countTargetType": "weapon",
        "countBuffPointTypes": [
          "star"
        ],
        "countSourceTypes": [
          "ball"
        ],
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-cyan-300"
      },
      "onLoopComplete": {
        "triggerDiamondTargetsByCounterMultiplier": 1
      },
      "triggerSoundEffect": "radioWave",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "warp_device",
        "resonance_charm"
      ]
    },
    "temporal_rhythm_striker": {
      "id": "temporal_rhythm_striker",
      "name": "时律击发器",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "\n□▣\n□▣\n☆□☆\n□☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "triggerTarget": true
        }
      },
      "image": "时律击发器",
      "effectDescription": "每隔#{1}秒：计数${+1}。\n触发球转满一圈时：触发☆位置的#[武器]，触发次数等同于计数（触发后计数清零）。",
      "description": "时间即是弹药。",
      "counterConfig": {
        "type": "battle",
        "displayMode": "current",
        "maxCount": 999999999999999,
        "resetOnMax": false,
        "onMaxEffects": [],
        "countBuffPointTriggers": false
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-violet-300"
      },
      "battlePeriodicEffects": {
        "interval": 1,
        "incrementOwnCounter": 1,
        "effects": []
      },
      "onLoopComplete": {
        "triggerStarTargetsByCounterMultiplier": 1
      },
      "triggerSoundEffect": "radioWave",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.largeBagLover"
      }
    },
    "warp_device": {
      "id": "warp_device",
      "name": "跃迁装置",
      "type": "medium",
      "rarity": "rare",
      "shapePattern": "\n□□☆\n□□□□\n☆□▣▣◉\n□□□□\n□□☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "triggerTarget": true
        }
      },
      "image": "跃迁装置",
      "effectDescription": "触发时：触发☆位置的#[武器]。",
      "description": "空间跃迁。",
      "triggerSoundEffect": "warp"
    },
    "warp_metronome": {
      "id": "warp_metronome",
      "name": "蓄力装置",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "☆□▣▣□☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "triggerTarget": true
        }
      },
      "image": "蓄力装置",
      "effectDescription": "触发球转满一圈时：计数${+1}。\n计数满${10}时：触发☆位置的#[武器]（伤害${+500%}），清空计数。",
      "description": "数字越大越爽。",
      "counterDisplay": {
        "template": "{count}/10",
        "color": "text-amber-300"
      },
      "counterConfig": {
        "type": "battle",
        "maxCount": 10,
        "resetOnMax": true,
        "onMaxEffects": [],
        "countBuffPointTriggers": false
      },
      "onLoopComplete": {
        "incrementOwnCounter": 1,
        "counterMaxEffects": [
          {
            "type": "trigger_star_targets",
            "damageMultiplier": 6
          }
        ]
      },
      "triggerSoundEffect": "radioWave",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "warp_device",
        "metronome"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.singleHit99"
      }
    },
    "guard_relay": {
      "id": "guard_relay",
      "name": "反震机括",
      "type": "medium",
      "rarity": "rare",
      "shapePattern": "\n☆☆\n□□▣\n□□▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "triggerTarget": true
        }
      },
      "image": "反震机括",
      "effectDescription": "护甲抵挡敌人攻击时：触发☆位置的#[武器]。",
      "description": "格挡，冲击。",
      "onArmorBlock": {
        "chance": 100,
        "triggerStarTargets": 1
      },
      "triggerSoundEffect": "radioWave"
    },
    "divine_focus": {
      "id": "divine_focus",
      "name": "聚焦仪",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n◉\n▣\n▣\n☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "triggerTarget": true,
          "addCritRate": 100
        }
      },
      "image": "聚焦仪",
      "effectDescription": "触发时：触发☆位置的#[武器]（必定暴击）。",
      "description": "聚焦致命一击。",
      "triggerSoundEffect": "drip"
    },
    "arcane_bow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "arcane_bow",
      "name": "魔弓",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n☆▣\n☆▣◉\n☆▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "bonusMagicDamageFromMana": true,
          "halveManaOnTrigger": true
        }
      },
      "image": "魔弓",
      "effectDescription": "触发时：触发☆位置的$[投掷物]#[武器]（附加等同![魔力]层数的魔法伤害，触发后魔力减半）。",
      "description": "魔法制造。",
      "tags": [
        "ranged",
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "short_bow",
        "magic_orb"
      ],
      "triggerSoundEffect": "bow"
    },
    "split_bow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "split_bow",
      "name": "分裂弓",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n□◉\n☆▣\n☆▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "damageAllEnemies": true
        }
      },
      "image": "分裂弓",
      "effectDescription": "触发时：触发☆位置的$[投掷物]#[武器]（攻击会命中所有敌人）。",
      "description": "一箭化千矢，万敌皆伏诛。",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "short_bow",
        "whetstone"
      ],
      "triggerSoundEffect": "bow"
    },
    "sun_piercer_bow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "sun_piercer_bow",
      "name": "贯日之弓",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "\n□□▣\n☆☆▣◉\n□□▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "randomTriggerTarget": [
            {
              "times": 10,
              "chance": 100
            }
          ],
          "damageMultiplierReductionPerTrigger": 0.1
        }
      },
      "image": "贯日之弓",
      "effectDescription": "触发时：☆位置的$[投掷物]#[武器]立即触发!{10}次，每次触发伤害降低${10%}。",
      "description": "一弓开昼，十矢贯日。",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "echo_bow",
        "split_bow"
      ],
      "triggerSoundEffect": "bow"
    },
    "repeating_crossbow": {
      "id": "repeating_crossbow",
      "name": "连弩",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "\n☆▣▣◉",
      "triggerTypeEffects": {
        "circle": {
          "selfRepeatCount": 3
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "damageMultiplier": 0.5
        }
      },
      "image": "连弩",
      "effectDescription": "触发时：☆位置的$[投掷物]#[武器]立即触发!{4}次（伤害降低${50%}）。",
      "description": "连射不停，密如骤雨。",
      "tags": [
        "ranged"
      ],
      "triggerSoundEffect": "slingshot",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "slingshot",
        "combo_rune"
      ]
    },
    "sleeve_launcher": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "sleeve_launcher",
      "name": "暗器袖筒",
      "type": "medium",
      "rarity": "rare",
      "shapePattern": "☆▣▣◉",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "hidden_weapon",
          "triggerTarget": true,
          "damageMultiplier": 1.5
        }
      },
      "image": "暗器袖筒",
      "effectDescription": "触发时：触发☆位置的$[暗器]#[武器]（伤害${+50%}）。",
      "description": "袖中藏锋，出其不意。"
    },
    "combo_rune": {
      "id": "combo_rune",
      "name": "连击符文",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "☆▣▣☆",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "triggerTarget": true
        }
      },
      "image": "连击符文",
      "effectDescription": "☆位置的#[武器]触发时：计数${+1}。\n计数满${5}时：触发☆位置的#[武器]。",
      "description": "一鼓作气。",
      "counterConfig": {
        "type": "battle",
        "countTargetType": "weapon",
        "maxCount": 5,
        "resetOnMax": true,
        "countSourceTypes": [],
        "skipCountOnCounterMaxChain": true,
        "onMaxEffects": [
          {
            "type": "trigger_star_targets",
            "value": 1
          }
        ]
      }
    },
    "puppet_gearwork": {
      "id": "puppet_gearwork",
      "name": "傀儡戏台",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "\n☆▣▣☆\n☆▣▣☆",
      "buffs": {
        "star": {
          "targetTag": "doll",
          "triggerOtherTargetsOnTrigger": {
            "targetTag": "doll",
            "excludeTriggered": true,
            "blockedSourceTypes": [
              "medium",
              "counter"
            ]
          }
        }
      },
      "image": "傀儡戏台",
      "effectDescription": "☆位置的$[娃娃]触发时：触发其他☆位置的$[娃娃]（无法连环触发）。",
      "description": "舞台剧开幕了。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "combo_rune",
        "clockwork"
      ]
    },
    "beast_pact_seal": {
      "id": "beast_pact_seal",
      "name": "兽契方印",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "\n□□☆\n□□☆\n☆☆▣☆☆\n□□☆\n□□☆",
      "buffs": {
        "star": {
          "targetTag": "creature",
          "triggerTarget": true
        }
      },
      "image": "兽契方印",
      "effectDescription": "☆位置的#[生物]触发时：计数${+1}。\n计数满${10}时：触发☆位置的#[生物]。\n媒介无法被触发。",
      "description": "兽群会回应下一次呼唤。",
      "counterConfig": {
        "type": "battle",
        "countTargetTag": "creature",
        "maxCount": 10,
        "resetOnMax": true,
        "countSourceTypes": [],
        "skipCountOnCounterMaxChain": true,
        "onMaxEffects": [
          {
            "type": "trigger_star_targets",
            "value": 1
          }
        ]
      }
    },
    "beast_tide_nest": {
      "id": "beast_tide_nest",
      "name": "兽潮灵巢",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "\n□□☆□□\n□☆▣▣□☆\n☆□▣▣☆\n□□□☆□",
      "buffs": {
        "star": {
          "targetTag": "creature",
          "triggerRandomTargetOnTriggerChance": 40,
          "triggerRandomTargetOnTriggerChancePerTarget": 10,
          "triggerRandomTargetOnTriggerChanceReductionPerChain": 10,
          "triggerRandomTargetOnTriggerExclusiveChain": true
        }
      },
      "counterFromBuffTargets": {
        "buffPointType": "star",
        "targetTag": "creature",
        "countPerItem": 1
      },
      "counterDisplay": {
        "template": "{count}",
        "color": "text-amber-300"
      },
      "image": "兽潮灵巢",
      "effectDescription": "☆位置的#[生物]触发时：有%{40%}概率触发随机另外一个☆位置的#[生物]，☆位置每有一个生物额外加 10%。（可连锁触发，每连锁一次概率减少 10%）\n媒介无法被连锁触发。",
      "description": "兽潮一旦开始，便只会逐渐平息。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "spirit_gale_chime",
        "beast_pact_seal"
      ]
    },
    "gale_bow": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "gale_bow",
      "name": "疾风弓",
      "type": "medium",
      "rarity": "rare",
      "shapePattern": "\n□◉\n☆▣\n☆▣",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "staminaCostMultiplier": 0.5
        }
      },
      "image": "疾风弓",
      "effectDescription": "触发时：触发☆位置的$[投掷物]#[武器]（耐力消耗减半）。",
      "description": "面对疾风吧。",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "short_bow",
        "wind_crystal"
      ],
      "triggerSoundEffect": "bow"
    },
    "shadow_sleeve": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "shadow_sleeve",
      "name": "影舞袖筒",
      "type": "medium",
      "rarity": "epic",
      "shapePattern": "☆▣▣◉",
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "hidden_weapon",
          "randomTriggerTarget": [
            {
              "times": 2,
              "chance": 100
            }
          ],
          "damageMultiplier": 0.8,
          "removeEnemyPositiveStacks": 3
        }
      },
      "image": "影舞袖筒",
      "effectDescription": "触发时：☆位置的$[暗器]#[武器]立即触发!{2}次（伤害${-20%}）。\n击中敌人时：移除敌人${3}层正面状态。",
      "description": "没有无敌的防御，只有无敌的暗杀。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "sleeve_launcher",
        "shadow_bracer"
      ]
    },
    "blood_pact_string": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "blood_pact_string",
      "name": "血契噬弦",
      "type": "medium",
      "rarity": "legendary",
      "shapePattern": "\n□◉\n☆▣◇\n☆▣◇",
      "triggerTypeEffects": {
        "circle": {
          "selfDamagePercent": 1
        }
      },
      "buffs": {
        "star": {
          "targetType": "weapon",
          "targetTag": "projectile",
          "triggerTarget": true,
          "damageByEnemyCurrentHpPercentOnHit": 1,
          "damageByEnemyCurrentHpPercentOnHitDamageType": "physical",
          "extraTriggerCountPerDiamondItem": 1
        },
        "diamond": {
          "targetType": "accessory"
        }
      },
      "image": "血契噬弦",
      "effectDescription": "触发时：消耗${1%}最大生命值，触发☆位置的$[投掷物]#[武器]!{1}次（附加敌人${1%}当前生命值的物理伤害）。\n◇位置每有一个#[配饰]，额外触发!{1}次。",
      "description": "以契为弦，以命换箭。",
      "tags": [
        "ranged"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "blood_string",
        "blood_contract"
      ],
      "triggerSoundEffect": "bow"
    }
  },
  "RelicItems": {
    "power_glove": {
      "id": "power_glove",
      "name": "毁灭手套",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣▣",
      "image": "毁灭手套",
      "description": "抛瓦！",
      "effectDescription": "所有#[武器]伤害!{+20%}。",
      "relicEffects": [
        {
          "type": "damage_boost",
          "value": 20
        }
      ]
    },
    "legend_crown": {
      "id": "legend_crown",
      "name": "传说王冠",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣▣",
      "image": "传说王冠",
      "description": "土豪流。",
      "effectDescription": "背包中每有一个传说物品，#[武器]伤害!{+5%}。",
      "relicEffects": [
        {
          "type": "weapon_damage_boost_per_legendary_item",
          "value": 5
        }
      ],
      "counterDisplay": {
        "template": "+{count}%",
        "color": "text-amber-300"
      },
      "initialPersistentCount": 0
    },
    "rough_battle_banner": {
      "id": "rough_battle_banner",
      "name": "粗粝战旗",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "image": "粗粝战旗",
      "description": "平民流。",
      "effectDescription": "背包中每有一个普通物品，#[武器]伤害!{+5%}。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.hungryTravelerSlain"
      },
      "relicEffects": [
        {
          "type": "weapon_damage_boost_per_common_item",
          "value": 5
        }
      ],
      "counterDisplay": {
        "template": "+{count}%",
        "color": "text-stone-200"
      },
      "initialPersistentCount": 0
    },
    "lucky_dice": {
      "id": "lucky_dice",
      "name": "幸运骰子",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣",
      "image": "幸运骰子",
      "effectDescription": "刷新商店时：有%{20%}概率不消耗刷新费。",
      "description": "运气也是实力的一部分。",
      "relicEffects": [
        {
          "type": "free_refresh_chance",
          "value": 20
        }
      ]
    },
    "thornblood_totem": {
      "id": "thornblood_totem",
      "name": "棘血图腾",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "image": "棘血图腾",
      "effectDescription": "敌人受到![荆棘]伤害时：恢复等额生命值。",
      "description": "扎人回血。",
      "relicEffects": [
        {
          "type": "heal_on_thorns_damage",
          "value": 100
        }
      ]
    },
    "mana_guard_shard": {
      "id": "mana_guard_shard",
      "name": "护魔碎片",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣",
      "image": "护魔碎片",
      "effectDescription": "获得![魔力]时：有%{50%}概率获得等同于获得数值的![护甲]。",
      "description": "魔力转换为护甲。",
      "relicEffects": [
        {
          "type": "armor_on_mana_gain_chance",
          "value": 50,
          "value2": 1
        }
      ]
    },
    "pain_orb": {
      "id": "pain_orb",
      "name": "痛觉宝珠",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "triggerTypeEffects": {
        "self": {
          "onPlayerHit": true,
          "triggerSource": [
            "enemy_attack"
          ],
          "applyPlayerStatus": [
            {
              "type": "mana",
              "stacks": 2
            }
          ]
        }
      },
      "image": "痛觉宝珠",
      "effectDescription": "被敌人攻击时触发：获得${2}层![魔力]。",
      "description": "痛觉即魔觉。",
      "tags": [
        "magic"
      ]
    },
    "mana_censer": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "mana_censer",
      "name": "聚魔香炉",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "聚魔香炉",
      "effectDescription": "$[魔法]物品触发时：计数${+1}。\n每隔#{5}秒：获得等同于计数的![魔力]，计数清空。",
      "description": "魔力的香气。",
      "tags": [
        "magic"
      ],
      "counterDisplay": {
        "template": "{count}",
        "color": "text-sky-300"
      },
      "relicEffects": [
        {
          "type": "magic_item_trigger_counter_mana_interval",
          "value": 5,
          "value2": 1
        }
      ]
    },
    "loop_guard_plate": {
      "id": "loop_guard_plate",
      "name": "巡环护片",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣",
      "image": "巡环护片",
      "effectDescription": "触发球转满一圈时：计数${+1}，获得等同于计数的![护甲]（计数最高${30}）。",
      "description": "越转越硬。",
      "counterConfig": {
        "type": "battle",
        "displayMode": "current_over_max",
        "maxCount": 30,
        "capAtMax": true,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "relicEffects": [
        {
          "type": "armor_on_loop_counter",
          "value": 30,
          "value2": 1
        }
      ]
    },
    "thornplate_emblem": {
      "id": "thornplate_emblem",
      "name": "棘甲纹章",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣",
      "image": "棘甲纹章",
      "effectDescription": "获得![护甲]时：获得!{1}层![荆棘]。",
      "description": "乌龟流最后一块拼图。",
      "relicEffects": [
        {
          "type": "thorns_on_armor_gain",
          "value": 1
        }
      ]
    },
    "thorn_spindle": {
      "id": "thorn_spindle",
      "name": "荆刺转轴",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "▣",
      "image": "荆刺转轴",
      "effectDescription": "触发球转弯时：获得!{1}层![荆棘]。",
      "description": "每一记转角，都会留下倒刺。",
      "relicEffects": [
        {
          "type": "thorns_on_turn",
          "value": 1
        }
      ]
    },
    "swift_loop_sigil": {
      "id": "swift_loop_sigil",
      "name": "速环刻印",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣▣",
      "image": "速环刻印",
      "effectDescription": "触发球单圈最短用时限制降低${0.5}秒。",
      "description": "飞一样的速度。",
      "relicEffects": [
        {
          "type": "min_ball_loop_time_reduction",
          "value": 0.5
        }
      ]
    },
    "frenzy_loop_sigil": {
      "id": "frenzy_loop_sigil",
      "name": "狂心引擎",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣▣",
      "image": "狂心引擎",
      "effectDescription": "每有!{1}层![狂热]，触发球单圈最短用时限制降低${0.01}秒（最高降低${0.5}秒）。",
      "description": "心率一百八。",
      "relicEffects": [
        {
          "type": "min_ball_loop_time_reduction_per_frenzy",
          "value": 0.01,
          "value2": 0.5
        }
      ]
    },
    "lucky_d16": {
      "id": "lucky_d16",
      "name": "幸运十六面骰",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣",
      "image": "幸运十六面骰",
      "effectDescription": "刷新商店时：有%{30%}概率不消耗刷新费。",
      "description": "十六面的骰子，面面有惊喜。",
      "relicEffects": [
        {
          "type": "free_refresh_chance",
          "value": 30
        }
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "lucky_dice",
        "four_leaf_clover"
      ]
    },
    "blood_orb": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "blood_orb",
      "name": "嗜血珠",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "▣",
      "image": "嗜血珠",
      "effectDescription": "击杀一个敌人时：最大生命值!{+4}。",
      "description": "番茄汁，我的最爱！",
      "relicEffects": [
        {
          "type": "on_kill_max_hp",
          "value": 4
        }
      ]
    },
    "blood_demon_heart": {
      "id": "blood_demon_heart",
      "name": "血魔心脏",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "special",
      "shapePattern": "\n▣",
      "image": "血魔心脏",
      "effectDescription": "当生命值低于${20%}时：球速${+50%}，触发球单圈最短用时限制降低${0.5}秒。",
      "description": "咚咚咚咚咚咚！",
      "noShop": true,
      "noDirectObtain": true,
      "relicEffects": [
        {
          "type": "low_hp_ball_speed_boost",
          "value": 50
        },
        {
          "type": "low_hp_min_ball_loop_time_reduction",
          "value": 0.5
        }
      ]
    },
    "blood_demon_finger_bone": {
      "id": "blood_demon_finger_bone",
      "name": "血魔指骨",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "血魔指骨",
      "effectDescription": "当生命值低于%{20%}时：获得!{10}层![狂热]和!{10}层![活力]。每场战斗仅触发一次。",
      "description": "都市传说物品。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.bloodDemonSlain"
      },
      "relicEffects": [
        {
          "type": "low_hp_frenzy_vitality_once",
          "value": 10,
          "value2": 10
        }
      ]
    },
    "wild_nest_heart": {
      "id": "wild_nest_heart",
      "name": "万灵巢心",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣",
      "image": "万灵巢心",
      "effectDescription": "触发球转满一圈时：背包中每有一种不同#[生物]，恢复%{1%}最大生命值。",
      "description": "高举双手，元气满满。",
      "counterDisplay": {
        "template": "{count}",
        "color": "text-emerald-300"
      },
      "initialPersistentCount": 0,
      "relicEffects": [
        {
          "type": "heal_percent_on_loop_per_unique_creature",
          "value": 1
        }
      ]
    },
    "all_spirit_core": {
      "id": "all_spirit_core",
      "name": "万灵之核",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "万灵之核",
      "effectDescription": "#[生物]触发时：恢复${1%}最大生命值。",
      "description": "巢心凝血，万灵同息。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "wild_nest_heart",
        "blood_stone"
      ],
      "relicEffects": [
        {
          "type": "heal_percent_on_creature_trigger",
          "value": 1
        }
      ]
    },
    "blood_pact_sigil": {
      "id": "blood_pact_sigil",
      "name": "血契印记",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "special",
      "shapePattern": "\n▣\n▣",
      "image": "血契印记",
      "effectDescription": "造成物理伤害时：将伤害的!{10%}转为恢复生命值。",
      "description": "你的主人：莉莉丝",
      "noShop": true,
      "noDirectObtain": true,
      "relicEffects": [
        {
          "type": "physical_life_steal",
          "value": 10
        }
      ]
    },
    "feast_cup": {
      "id": "feast_cup",
      "name": "蟒蛇十字架",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "蟒蛇十字架",
      "effectDescription": "免疫![中毒]伤害。",
      "description": "诶嘿。",
      "relicEffects": [
        {
          "type": "poison_immunity",
          "value": 1
        }
      ]
    },
    "blightmend_chalice": {
      "id": "blightmend_chalice",
      "name": "衔尾蛇环",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "衔尾蛇环",
      "effectDescription": "你受到的![中毒]伤害转为治疗效果。",
      "description": "甘之若饴。",
      "relicEffects": [
        {
          "type": "poison_damage_to_heal",
          "value": 1
        }
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "feast_cup",
        "healing_sprite"
      ]
    },
    "poison_chalice": {
      "id": "poison_chalice",
      "name": "毒蚀之杯",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "毒蚀之杯",
      "effectDescription": "敌人![中毒]层数减少时：有%{20%}概率不减少。",
      "description": "用来招待客人挺好。",
      "relicEffects": [
        {
          "type": "preserve_enemy_poison_chance",
          "value": 20
        }
      ],
      "tags": [
        "poison"
      ]
    },
    "venom_chalice": {
      "id": "venom_chalice",
      "name": "蚀毒圣杯",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "蚀毒圣杯",
      "effectDescription": "敌人![中毒]层数减少时：有%{35%}概率不减少。",
      "description": "干杯。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "poison_chalice",
        "serpent_ring"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.poison99"
      },
      "relicEffects": [
        {
          "type": "preserve_enemy_poison_chance",
          "value": 35
        }
      ],
      "tags": [
        "poison"
      ]
    },
    "venom_sac_specimen": {
      "id": "venom_sac_specimen",
      "name": "毒囊标本",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "image": "毒囊标本",
      "effectDescription": "敌人受到![中毒]伤害时：施加${1}层其他负面状态。",
      "description": "小众收集癖。",
      "relicEffects": [
        {
          "type": "poison_damage_random_debuff",
          "value": 1
        }
      ],
      "tags": [
        "poison"
      ]
    },
    "venom_lock_core": {
      "id": "venom_lock_core",
      "name": "蚀毒锁核",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣",
      "image": "蚀毒锁核",
      "effectDescription": "敌人的![中毒]状态不再被技能移除。",
      "description": "\"儿童玩具\"",
      "relicEffects": [
        {
          "type": "enemy_poison_skill_purge_protection"
        }
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.firstPoisonAppleEaten"
      },
      "tags": [
        "poison"
      ]
    },
    "storm_blossom": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "storm_blossom",
      "name": "暴雨梨花",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣▣",
      "image": "暴雨梨花",
      "effectDescription": "$[暗器]触发时：有%{30%}概率不消耗耐力。",
      "description": "梨花带雨，暗器如风。",
      "relicEffects": [
        {
          "type": "stamina_save_by_tag",
          "value": 30,
          "targetTag": "hidden_weapon"
        }
      ]
    },
    "sand_shadow": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "sand_shadow",
      "name": "含沙射影",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣▣",
      "image": "含沙射影",
      "effectDescription": "$[暗器]触发时：计数${+1}，攻击增加等同于计数。\n每隔#{5}秒：计数清空。",
      "description": "万针齐发。",
      "relicEffects": [
        {
          "type": "hidden_weapon_trigger_counter_damage",
          "value": 1,
          "value2": 5
        }
      ],
      "counterDisplay": {
        "template": "{count}",
        "color": "text-amber-300"
      },
      "tags": [
        "hidden_weapon"
      ]
    },
    "money_turtle": {
      "id": "money_turtle",
      "name": "金钱龟",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "common",
      "shapePattern": "▣",
      "image": "金钱龟",
      "effectDescription": "战斗结束时：获得等同于当前层数的金币。",
      "description": "来，来财",
      "relicEffects": [
        {
          "type": "battle_end_floor_gold",
          "value": 1
        }
      ]
    },
    "wealth_compass": {
      "id": "wealth_compass",
      "name": "财路罗盘",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "财路罗盘",
      "effectDescription": "战斗结束时：获得等同于轨道区域内背包格子数量的金币。",
      "description": "它总能替你指出，哪条轨道最值钱。",
      "relicEffects": [
        {
          "type": "battle_end_orbit_bag_gold",
          "value": 1
        }
      ]
    },
    "thief_gloves": {
      "id": "thief_gloves",
      "name": "窃贼手套",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "窃贼手套",
      "effectDescription": "攻击敌人时：有%{10%}概率获得!{1}金币。",
      "description": "顺手牵羊。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.firstDungeonClear"
      },
      "relicEffects": [
        {
          "type": "gold_on_enemy_hit_chance",
          "value": 10,
          "value2": 1
        }
      ]
    },
    "goldfinger_gloves": {
      "id": "goldfinger_gloves",
      "name": "摸金手套",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "摸金手套",
      "effectDescription": "攻击敌人时：有%{15%}概率获得!{1}金币。",
      "description": "摸摸手，发大财。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "thief_gloves",
        "lucky_coin"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.bankGoldOver1000"
      },
      "relicEffects": [
        {
          "type": "gold_on_enemy_hit_chance",
          "value": 15,
          "value2": 1
        }
      ]
    },
    "challenger_medal": {
      "id": "challenger_medal",
      "name": "挑战者勋章",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "挑战者勋章",
      "effectDescription": "敌人生命值和攻击力增加${50%}，战利品的金币奖励增加${50%}。",
      "description": "风险与收益并存。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.allNormalChallengesClear"
      },
      "relicEffects": [
        {
          "type": "enemy_stat_boost_percent",
          "value": 50
        },
        {
          "type": "battle_reward_gold_boost_percent",
          "value": 50
        }
      ]
    },
    "hero_proof": {
      "id": "hero_proof",
      "name": "勇者之证",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "勇者之证",
      "effectDescription": "敌人生命值和攻击力增加${100%}，战利品的金币奖励增加${100%}。",
      "description": "勇者之路，试炼重重。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "challenger_medal",
        "omen_badge"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.allNightmareChallengesClear"
      },
      "relicEffects": [
        {
          "type": "enemy_stat_boost_percent",
          "value": 100
        },
        {
          "type": "battle_reward_gold_boost_percent",
          "value": 100
        }
      ]
    },
    "POVERTY_CERTIFICATE_ITEM_ID": {
      "id": "POVERTY_CERTIFICATE_ITEM_ID",
      "name": "贫困证明",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "special",
      "shapePattern": "▣",
      "image": "贫困证明",
      "effectDescription": "战斗结束时：背包里每有一个普通物品，额外获得 5 金币。",
      "description": "盖章是真的，口袋也是真的空。",
      "noShop": true,
      "noDirectObtain": true,
      "relicEffects": [
        {
          "type": "battle_end_common_item_gold",
          "value": 5
        }
      ]
    },
    "garrison_flywheel": {
      "id": "garrison_flywheel",
      "name": "卫戍飞轮",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "卫戍飞轮",
      "effectDescription": "每装备一件#[防具]，基础球速增加${10%}。",
      "description": "护甲越厚，飞轮就催得越急。",
      "relicEffects": [
        {
          "type": "ball_speed_per_defense",
          "value": 10
        }
      ]
    },
    "shop_vip_card": {
      "id": "shop_vip_card",
      "name": "商店VIP卡",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "common",
      "shapePattern": "▣",
      "image": "商店VIP卡",
      "effectDescription": "商店打折概率翻倍。",
      "description": "尊贵的会员身份，享受更多折扣优惠。",
      "relicEffects": [
        {
          "type": "shop_discount_boost",
          "value": 2
        }
      ]
    },
    "durian_fruit_coupon": {
      "id": "durian_fruit_coupon",
      "name": "丰果契券",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "丰果契券",
      "effectDescription": "商店中的$[水果]总是打折。",
      "description": "有一个人前来买瓜。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.firstDurianEaten"
      },
      "relicEffects": [
        {
          "type": "fruit_shop_always_discount",
          "value": 1
        }
      ]
    },
    "bone_nail": {
      "id": "bone_nail",
      "name": "骨钉",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣▣",
      "image": "骨钉",
      "effectDescription": "![易伤]状态的敌人受到伤害增加!{75%}。",
      "description": "感受痛苦吧。",
      "relicEffects": [
        {
          "type": "vulnerable_damage_boost",
          "value": 75
        }
      ]
    },
    "bone_spike": {
      "id": "bone_spike",
      "name": "骨刺",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣▣",
      "image": "骨刺",
      "effectDescription": "![易伤]状态的敌人受到伤害增加!{100%}。",
      "description": "痛，然后更痛。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "bone_nail",
        "whetstone"
      ],
      "relicEffects": [
        {
          "type": "vulnerable_damage_boost",
          "value": 100
        }
      ]
    },
    "dragon_tail": {
      "id": "dragon_tail",
      "name": "龙尾",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣\n▣▣",
      "image": "龙尾",
      "effectDescription": "#[武器]触发暴击时：恢复!{5}耐力。",
      "description": "龙也会断尾求生吗？",
      "relicEffects": [
        {
          "type": "stamina_restore_on_crit",
          "value": 5
        }
      ]
    },
    "holy_censer": {
      "id": "holy_censer",
      "name": "圣香炉",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "圣香炉",
      "effectDescription": "#[武器]触发暴击时：恢复${2%}最大生命值。",
      "description": "袅袅圣烟，治愈身心。",
      "relicEffects": [
        {
          "type": "heal_on_crit",
          "value": 2
        }
      ]
    },
    "venom_fang_ring": {
      "id": "venom_fang_ring",
      "name": "毒牙戒",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣",
      "image": "毒牙戒",
      "effectDescription": "#[武器]触发暴击时：对敌人施加!{2}层![中毒]。",
      "description": "暴击如毒牙，一击致命。",
      "relicEffects": [
        {
          "type": "poison_on_crit",
          "value": 2
        }
      ]
    },
    "weakpoint_lens": {
      "id": "weakpoint_lens",
      "name": "弱点透镜",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "弱点透镜",
      "effectDescription": "#[武器]触发暴击时：对敌人施加!{2}层![易伤]。",
      "description": "我看到你的弱点了。",
      "relicEffects": [
        {
          "type": "vulnerable_on_weapon_crit",
          "value": 2
        }
      ]
    },
    "candle_holder": {
      "id": "candle_holder",
      "name": "烛台",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "烛台",
      "effectDescription": "正面增益状态层数减少时：有%{20%}概率不减少。",
      "description": "再续一杯。",
      "relicEffects": [
        {
          "type": "preserve_positive_buff_chance",
          "value": 20
        }
      ]
    },
    "unyielding_mark": {
      "id": "unyielding_mark",
      "name": "不屈刻印",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣",
      "image": "不屈刻印",
      "effectDescription": "![强力]层数减少时：有%{30%}概率不减少。",
      "description": "力未散，锋未钝。",
      "relicEffects": [
        {
          "type": "preserve_strength_chance",
          "value": 30
        }
      ]
    },
    "undying_battle_mark": {
      "id": "undying_battle_mark",
      "name": "不灭战印",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "不灭战印",
      "effectDescription": "![强力]层数减少时：有%{50%}概率不减少。",
      "description": "战意不灭，强力不散。",
      "relicEffects": [
        {
          "type": "preserve_strength_chance",
          "value": 50
        }
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.strengthOver99"
      },
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "unyielding_mark",
        "strength_emblem"
      ]
    },
    "millennium_ginseng": {
      "id": "millennium_ginseng",
      "name": "千年人参",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "image": "千年人参",
      "effectDescription": "休整阶段冥想时：额外+${10}最大生命值。",
      "description": "上等补品。",
      "relicEffects": [
        {
          "type": "rest_recuperate_boost",
          "value": 10
        }
      ]
    },
    "ginseng_immortal": {
      "id": "ginseng_immortal",
      "name": "参仙",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "epic",
      "shapePattern": "▣",
      "image": "参仙",
      "effectDescription": "休整阶段冥想时：额外+${20}最大生命值。",
      "description": "人参都成仙了。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "millennium_ginseng",
        "holy_potion"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.hpOver500"
      },
      "relicEffects": [
        {
          "type": "rest_recuperate_boost",
          "value": 20
        }
      ]
    },
    "vajra": {
      "id": "vajra",
      "name": "金刚杵",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "epic",
      "shapePattern": "▣▣",
      "image": "金刚杵",
      "effectDescription": "休整阶段锻炼时：额外+${5}最大耐力。",
      "description": "能量饮料。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.staminaOver200"
      },
      "relicEffects": [
        {
          "type": "rest_exercise_boost",
          "value": 5
        }
      ]
    },
    "diamond_vajra": {
      "id": "diamond_vajra",
      "name": "金刚宝杵",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣▣",
      "image": "金刚宝杵",
      "effectDescription": "休整阶段锻炼时：额外+${8}最大耐力。",
      "description": "蛋白粉。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "vajra",
        "strength_potion"
      ],
      "relicEffects": [
        {
          "type": "rest_exercise_boost",
          "value": 8
        }
      ]
    },
    "angel_breath": {
      "id": "angel_breath",
      "name": "天使吐息",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "天使吐息",
      "effectDescription": "死亡时：恢复%{1}点生命值，获得!{5}层![灵体]。每场战斗只会触发一次。",
      "description": "五秒真男人。",
      "relicEffects": [
        {
          "type": "revive_on_death",
          "value": 1
        }
      ]
    },
    "sarira": {
      "id": "sarira",
      "name": "舍利子",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣",
      "image": "舍利子",
      "effectDescription": "死亡时：有%{10%}概率复活，并恢复%{10%}生命值。",
      "description": "运气好，死不了。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.lifeOnTheLine"
      },
      "relicEffects": [
        {
          "type": "revive_chance_on_death",
          "value": 10,
          "value2": 10
        }
      ]
    },
    "ANCIENT_WILL_ITEM_ID": {
      "id": "ANCIENT_WILL_ITEM_ID",
      "name": "上古意志",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "special",
      "shapePattern": "\n▣",
      "image": "上古意志",
      "effectDescription": "死亡时：复活并恢复%{100%}生命值，销毁。",
      "description": "我有两条命。",
      "noShop": true,
      "noDirectObtain": true,
      "relicEffects": [
        {
          "type": "revive_full_destroy_on_death",
          "value": 100
        }
      ]
    },
    "alchemist_heart": {
      "id": "alchemist_heart",
      "name": "炼金师之心",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "炼金师之心",
      "effectDescription": "使用$[药水]时：永久增加#{5}点最大生命值。",
      "description": "每一滴药水都是生命的馈赠。",
      "relicEffects": [
        {
          "type": "max_hp_on_potion_use",
          "value": 5
        }
      ]
    },
    "philosopher_stone": {
      "id": "philosopher_stone",
      "name": "贤者之石",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "贤者之石",
      "effectDescription": "使用$[药水]时：永久增加#{10}点最大生命值。",
      "description": "等价交换。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "alchemist_heart",
        "lucky_coin"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.potionMaster"
      },
      "relicEffects": [
        {
          "type": "max_hp_on_potion_use",
          "value": 10
        }
      ]
    },
    "pharmacist_cert": {
      "id": "pharmacist_cert",
      "name": "药师证明",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣",
      "image": "药师证明",
      "effectDescription": "战斗结束时：有%{20%}概率获得一瓶随机药水。",
      "description": "国家级炼金术证明。",
      "relicEffects": [
        {
          "type": "potion_drop_chance",
          "value": 20
        }
      ]
    },
    "life_altar": {
      "id": "life_altar",
      "name": "生命祭坛",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "生命祭坛",
      "effectDescription": "耐力消耗不足时：消耗生命值代替耐力。",
      "description": "生命即是能量，能量即是生命。",
      "relicEffects": [
        {
          "type": "stamina_to_hp_conversion",
          "value": 1
        }
      ]
    },
    "venom_seal": {
      "id": "venom_seal",
      "name": "蚀毒之印",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣▣\n□▣",
      "image": "蚀毒之印",
      "effectDescription": "敌人受到![中毒]伤害时：有${30%}概率![打断]敌人。",
      "description": "毒入骨髓，攻势尽废。",
      "relicEffects": [
        {
          "type": "poison_interrupt_chance",
          "value": 30
        }
      ]
    },
    "sunrise_pendant": {
      "id": "sunrise_pendant",
      "name": "朝阳吊坠",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣▣",
      "image": "朝阳吊坠",
      "effectDescription": "触发点朝右触发时：有%{30%}概率获得!{3}层![疗愈]。",
      "description": "医院在右手边。",
      "relicEffects": [
        {
          "type": "regen_on_side",
          "value": 30,
          "value2": 3,
          "targetSide": 1
        }
      ]
    },
    "crescent_charm": {
      "id": "crescent_charm",
      "name": "弦月护符",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "弦月护符",
      "effectDescription": "触发点朝左触发时：有%{30%}概率不消耗耐力。",
      "description": "按摩店在左手边。",
      "relicEffects": [
        {
          "type": "stamina_save_on_side",
          "value": 30,
          "targetSide": 3
        }
      ]
    },
    "fury_heart": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "fury_heart",
      "name": "蓄力之心",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "蓄力之心",
      "effectDescription": "$[近战]武器由触发球触发时：计数${+1}。\n计数满${10}时：下次$[近战]武器触发时会触发!{2}次。",
      "description": "再等我十下。",
      "counterDisplay": {
        "template": "{count}/10",
        "color": "text-red-300"
      },
      "relicEffects": [
        {
          "type": "melee_ball_trigger_double_trigger",
          "value": 10
        }
      ]
    },
    "ironwill_clasp": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "ironwill_clasp",
      "name": "狮心遗骨",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣",
      "image": "狮心遗骨",
      "effectDescription": "获得![护甲]时：有%{50%}概率获得!{1}层![强力]。",
      "description": "狗也喜欢。",
      "relicEffects": [
        {
          "type": "strength_on_armor_gain_chance",
          "value": 50,
          "value2": 1
        }
      ]
    },
    "copper_wall_iron_bastion": {
      "id": "copper_wall_iron_bastion",
      "name": "壁垒之心",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣",
      "image": "壁垒之心",
      "effectDescription": "获得![护甲]的层数额外${+50%}。",
      "description": "叠甲，过！",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.armorOver99"
      },
      "relicEffects": [
        {
          "type": "armor_gain_boost_percent",
          "value": 50
        }
      ]
    },
    "tenfold_edge_gear": {
      "id": "tenfold_edge_gear",
      "name": "十锋齿轮",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣",
      "image": "十锋齿轮",
      "effectDescription": "#[武器]由触发球触发时：计数${+1}。\n计数满${10}时：下次#[武器]触发造成的伤害!{×2}，然后计数清空。",
      "description": "买十送一。",
      "counterDisplay": {
        "template": "{count}/10",
        "color": "text-amber-300"
      },
      "relicEffects": [
        {
          "type": "weapon_ball_trigger_double_damage",
          "value": 10
        }
      ]
    },
    "beast_echo_totem": {
      "id": "beast_echo_totem",
      "name": "兽灵回响",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "兽灵回响",
      "effectDescription": "#[生物]触发时：有%{30%}概率再次触发一次。",
      "description": "野性之魂。",
      "relicEffects": [
        {
          "type": "creature_retrigger_chance",
          "value": 30
        }
      ]
    },
    "beast_call_horn": {
      "id": "beast_call_horn",
      "name": "唤兽号角",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣▣",
      "image": "唤兽号角",
      "effectDescription": "战斗开始时：触发具有#[生物]标签的物品。",
      "description": "先攻！",
      "relicEffects": [
        {
          "type": "battle_start_trigger_items_by_tag",
          "targetTag": "creature"
        }
      ]
    },
    "myriad_beast_echo": {
      "id": "myriad_beast_echo",
      "name": "万灵回响",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "万灵回响",
      "effectDescription": "#[生物]触发时：有%{50%}概率再次触发一次。",
      "description": "再来一下。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "beast_echo_totem",
        "mandrake"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.creatureVictory"
      },
      "relicEffects": [
        {
          "type": "creature_retrigger_chance",
          "value": 50
        }
      ]
    },
    "venom_crest": {
      "id": "venom_crest",
      "name": "毒蔓徽记",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣▣",
      "image": "毒蔓徽记",
      "effectDescription": "敌人受到伤害时：施加${1}层![中毒]。",
      "description": "偷偷上毒。",
      "relicEffects": [
        {
          "type": "poison_on_enemy_hit",
          "value": 1
        }
      ],
      "tags": [
        "poison"
      ]
    },
    "plague_rosary": {
      "id": "plague_rosary",
      "name": "瘟疫念珠",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "image": "瘟疫念珠",
      "effectDescription": "受到治疗时：给随机一个敌人施加${2}层![中毒]。",
      "description": "祈祷时，不要忘了诅咒。",
      "relicEffects": [
        {
          "type": "poison_on_heal",
          "value": 2
        }
      ],
      "tags": [
        "poison"
      ]
    },
    "sinner_shackle": {
      "id": "sinner_shackle",
      "name": "罪人镣铐",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣▣",
      "image": "罪人镣铐",
      "effectDescription": "受到伤害时：有%{50%}概率恢复${10}点耐力。",
      "description": "痛苦即是力量的源泉。",
      "relicEffects": [
        {
          "type": "damage_to_stamina_chance",
          "value": 50,
          "value2": 10
        }
      ]
    },
    "spirit_spring_heart": {
      "id": "spirit_spring_heart",
      "name": "灵泉之心",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣",
      "image": "灵泉之心",
      "effectDescription": "恢复生命值时：有%{30%}概率获得${1}层![魔力]。",
      "description": "泉涌之处，灵力自生。",
      "tags": [
        "magic"
      ],
      "relicEffects": [
        {
          "type": "mana_on_heal",
          "value": 30
        }
      ]
    },
    "grace_emblem": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "grace_emblem",
      "name": "恩典羽翎",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "恩典羽翎",
      "effectDescription": "恢复生命值时：有%{30%}概率获得${1}层随机正面状态。",
      "description": "祝福之奶。",
      "relicEffects": [
        {
          "type": "random_positive_status_on_heal",
          "value": 30,
          "value2": 1
        }
      ]
    },
    "prayer_fire_shard": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "prayer_fire_shard",
      "name": "祷火残片",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣",
      "image": "祷火残片",
      "effectDescription": "$[远程]武器攻击命中敌人时：施加!{2}层![灼烧]。",
      "description": "圣火不挑距离。",
      "relicEffects": [
        {
          "type": "burn_on_ranged_hit",
          "value": 2
        }
      ]
    },
    "prayer_turn_crystal": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "prayer_turn_crystal",
      "name": "折角祷晶",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣",
      "image": "折角祷晶",
      "effectDescription": "触发球转弯时：获得!{1}层![魔力]。",
      "description": "转弯也能蓄魔。",
      "tags": [
        "magic"
      ],
      "relicEffects": [
        {
          "type": "mana_on_turn",
          "value": 1
        }
      ]
    },
    "mercy_mirror": {
      "0": "p",
      "1": "r",
      "2": "i",
      "3": "e",
      "4": "s",
      "5": "t",
      "6": "e",
      "7": "s",
      "8": "s",
      "9": "O",
      "10": "n",
      "11": "l",
      "12": "y",
      "id": "mercy_mirror",
      "name": "慈辉镜",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "慈辉镜",
      "effectDescription": "恢复生命值时：对随机敌人造成等同数值的魔法伤害。",
      "description": "能奶又能打。",
      "tags": [
        "magic"
      ],
      "relicEffects": [
        {
          "type": "damage_random_enemy_on_heal",
          "value": 100
        }
      ]
    },
    "perseverance_heart": {
      "id": "perseverance_heart",
      "name": "坚守之心",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣",
      "image": "坚守之心",
      "effectDescription": "生命值低于%{50%}时：恢复%{10%}最大生命值。每场战斗仅触发一次。",
      "description": "相信的心就是你的魔法。",
      "relicEffects": [
        {
          "type": "low_hp_heal",
          "value": 10
        }
      ]
    },
    "plague_seed": {
      "id": "plague_seed",
      "name": "蔓疫之种",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣",
      "image": "蔓疫之种",
      "effectDescription": "敌人死亡时：将其![中毒]层数随机传播给其他存活的敌人。",
      "description": "传播死亡。",
      "relicEffects": [
        {
          "type": "poison_spread_on_death",
          "value": 1
        }
      ]
    },
    "battleworn_guard_stone": {
      "id": "battleworn_guard_stone",
      "name": "耐战护石",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣",
      "image": "耐战护石",
      "effectDescription": "受到攻击时：计数${+1}。\n计数满${5}时：阻挡下次攻击并清空计数。",
      "description": "满五免一。",
      "counterConfig": {
        "type": "battle",
        "displayMode": "current_over_max",
        "maxCount": 5,
        "capAtMax": true,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.perfectBattle"
      },
      "relicEffects": [
        {
          "type": "attack_block_counter",
          "value": 5
        }
      ]
    },
    "doll_life_scroll": {
      "id": "doll_life_scroll",
      "name": "灵偶命卷",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "灵偶命卷",
      "effectDescription": "你的#[娃娃]具有#[生物]标签。",
      "description": "给娃娃赋予生命。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.dollVictory"
      },
      "relicEffects": [
        {
          "type": "grant_tag_to_items_by_tag",
          "targetTag": "doll",
          "value": "creature"
        }
      ]
    },
    "centecho_sigil": {
      "id": "centecho_sigil",
      "name": "百响圣痕",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣",
      "image": "百响圣痕",
      "effectDescription": "物品触发时：计数${+1}。\n计数满${50}时：最大生命值提高%{1%}。（触发${100}次后变形成@[永恒圣痕]）。",
      "description": "等待都是值得的。",
      "initialPersistentCount": 0,
      "maxPersistentCount": 5000,
      "counterConfig": {
        "type": "persistent",
        "displayMode": "current_over_max",
        "maxCount": 50,
        "capAtMax": true,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "counterDisplay": {
        "template": "{count}/50",
        "color": "text-rose-300",
        "mode": "modulo_cycle",
        "cycle": 50,
        "showCycleOnZero": true,
        "secondary": {
          "template": "{count}/100",
          "color": "text-cyan-300",
          "mode": "floor_division",
          "divisor": 50,
          "maxCount": 100
        }
      },
      "transformations": [
        {
          "targetItemId": "eternal_mark",
          "condition": {
            "type": "persistent_count_at_least",
            "count": 5000
          }
        }
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.trigger99"
      },
      "relicEffects": [
        {
          "type": "item_trigger_counter",
          "value": 1
        },
        {
          "type": "item_trigger_counter_max_hp_percent",
          "value": 50,
          "value2": 1
        }
      ]
    },
    "eternal_mark": {
      "id": "eternal_mark",
      "name": "永恒圣痕",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣",
      "image": "永恒圣痕",
      "effectDescription": "每次受到的伤害不再超过%{10%}最大生命值。",
      "description": "最少挨十下。",
      "noShop": true,
      "noDirectObtain": true,
      "relicEffects": [
        {
          "type": "damage_taken_cap_percent_max_hp",
          "value": 10
        }
      ]
    },
    "eternal_hourglass": {
      "id": "eternal_hourglass",
      "name": "永恒沙漏",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣",
      "image": "永恒沙漏",
      "effectDescription": "疲劳延迟至第%{20}圈才开始。",
      "description": "让时光走得更慢些吧。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.firstFatigue"
      },
      "relicEffects": [
        {
          "type": "fatigue_delay",
          "value": 10
        }
      ]
    },
    "arcane_flux": {
      "id": "arcane_flux",
      "name": "奥术涌流",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣",
      "image": "奥术涌流",
      "effectDescription": "所有魔法伤害会有%{50%}~%{200%}的法术波动。",
      "description": "总感觉有 bug，但是找不到。",
      "relicEffects": [
        {
          "type": "magic_damage_variance",
          "value": [
            50,
            100
          ]
        }
      ]
    },
    "deflagration_core": {
      "id": "deflagration_core",
      "name": "爆燃核心",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣",
      "image": "爆燃核心",
      "effectDescription": "携带![灼烧]的敌人死亡时：对所有存活敌人造成等同于其灼烧层数×#{3}的伤害。",
      "description": "火烧连营。",
      "relicEffects": [
        {
          "type": "burn_explode_on_death",
          "value": 3
        }
      ]
    },
    "primordial_fire": {
      "id": "primordial_fire",
      "name": "原初之火",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n□▣□\n▣▣▣",
      "image": "原初之火",
      "effectDescription": "![灼烧]造成的伤害变为!{3}倍。",
      "description": "万火之源，焚尽一切。",
      "relicEffects": [
        {
          "type": "burn_damage_multiplier",
          "value": 3
        }
      ]
    },
    "calibrator": {
      "id": "calibrator",
      "name": "校准仪",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣▣",
      "image": "校准仪",
      "effectDescription": "$[投掷物]暴击伤害${+50%}。",
      "description": "精准校准，百发百中。",
      "relicEffects": [
        {
          "type": "projectile_crit_damage_boost",
          "value": 50
        }
      ]
    },
    "hex_quiver": {
      "id": "hex_quiver",
      "name": "咒翎刻印",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "咒翎刻印",
      "effectDescription": "$[投掷物]命中敌人时：对其施加等同于该投掷物格子数的随机负面状态。",
      "description": "配合大飞镖，不敢想。",
      "relicEffects": [
        {
          "type": "projectile_random_debuff_on_hit",
          "value": 1
        }
      ]
    },
    "venomheart_brooch": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "venomheart_brooch",
      "name": "毒心胸针",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣",
      "image": "毒心胸针",
      "effectDescription": "$[投掷物]触发时：计数${+1}。\n计数满${10}时：对全体敌人施加!{3}层![中毒]。",
      "description": "恶毒皇后配饰。",
      "counterDisplay": {
        "template": "{count}/10",
        "color": "text-emerald-300"
      },
      "relicEffects": [
        {
          "type": "projectile_trigger_poison_counter",
          "value": 10,
          "value2": 3
        }
      ],
      "tags": [
        "poison"
      ]
    },
    "springfeather_quiver": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "springfeather_quiver",
      "name": "回春箭羽",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "回春箭羽",
      "effectDescription": "$[投掷物]触发时：计数${+1}。\n每隔#{5}秒：获得等同于计数的![疗愈]，计数清空。",
      "description": "治愈之春。",
      "counterDisplay": {
        "template": "{count}",
        "color": "text-emerald-300"
      },
      "relicEffects": [
        {
          "type": "projectile_trigger_counter_regeneration_interval",
          "value": 5,
          "value2": 1
        }
      ]
    },
    "feather_sigil": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "feather_sigil",
      "name": "失重线圈",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣▣",
      "image": "失重线圈",
      "effectDescription": "$[投掷物]被触发时：有%{30%}概率不消耗耐力。",
      "description": "轻如无物。",
      "relicEffects": [
        {
          "type": "stamina_save_by_tag",
          "value": 30,
          "targetTag": "projectile"
        }
      ]
    },
    "forest_breath_totem": {
      "0": "r",
      "1": "a",
      "2": "n",
      "3": "g",
      "4": "e",
      "5": "r",
      "6": "O",
      "7": "n",
      "8": "l",
      "9": "y",
      "id": "forest_breath_totem",
      "name": "森息图腾",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "森息图腾",
      "effectDescription": "#[媒介]触发时：恢复%{3%}最大生命值。",
      "description": "生生不息。",
      "relicEffects": [
        {
          "type": "medium_trigger_heal_percent",
          "value": 3
        }
      ]
    },
    "needle_box": {
      "id": "needle_box",
      "name": "千针匣",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣▣",
      "image": "千针匣",
      "effectDescription": "$[暗器]造成伤害时：附加${2}层![中毒]。",
      "description": "匣中千针，针针见血。",
      "relicEffects": [
        {
          "type": "hidden_weapon_poison_on_hit",
          "value": 2
        }
      ]
    },
    "shuriken": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "shuriken",
      "name": "手里剑",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "手里剑",
      "effectDescription": "$[暗器]造成伤害时：有%{50%}概率造成!{1}层随机负面状态。",
      "description": "这可是涂毒的暗器。",
      "relicEffects": [
        {
          "type": "hidden_weapon_random_debuff_on_damage_chance",
          "value": 50,
          "value2": 1
        }
      ]
    },
    "shadow_ailment_stiletto": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "shadow_ailment_stiletto",
      "name": "影疾刺针",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣\n▣",
      "image": "影疾刺针",
      "description": "趁你病，要你命。",
      "effectDescription": "攻击![易伤]状态敌人时：施加!{2}层随机其他负面状态。",
      "relicEffects": [
        {
          "type": "random_other_debuff_on_vulnerable_hit",
          "value": 2
        }
      ]
    },
    "wound_siphon_thread": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "wound_siphon_thread",
      "name": "创痕丝线",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣",
      "image": "创痕丝线",
      "description": "生命建立在别人的痛苦之上。",
      "effectDescription": "攻击![易伤]状态敌人时：获得!{2}层![疗愈]。",
      "relicEffects": [
        {
          "type": "regeneration_on_vulnerable_hit",
          "value": 2
        }
      ]
    },
    "assassin_codex": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "assassin_codex",
      "name": "刺客秘笈",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "刺客秘笈",
      "effectDescription": "$[暗器]触发后：有%{20%}概率再次触发一次。",
      "description": "记载着暗杀的奥义。",
      "relicEffects": [
        {
          "type": "hidden_weapon_retrigger_chance",
          "value": 20
        }
      ]
    },
    "shadow_kill_codex": {
      "0": "a",
      "1": "s",
      "2": "s",
      "3": "a",
      "4": "s",
      "5": "s",
      "6": "i",
      "7": "n",
      "8": "O",
      "9": "n",
      "10": "l",
      "11": "y",
      "id": "shadow_kill_codex",
      "name": "影杀秘笈",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "影杀秘笈",
      "effectDescription": "$[暗器]触发后：有%{35%}概率再次触发一次。",
      "description": "影子替你把剩下的动作做完。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "assassin_codex",
        "weakpoint_mark"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.hiddenWeaponVictory"
      },
      "relicEffects": [
        {
          "type": "hidden_weapon_retrigger_chance",
          "value": 35
        }
      ]
    },
    "flame_chalice": {
      "id": "flame_chalice",
      "name": "火焰杯",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "火焰杯",
      "effectDescription": "敌人![灼烧]层数减少时：有%{20%}概率不减少。",
      "description": "里面有个纸条，哈利...",
      "relicEffects": [
        {
          "type": "preserve_enemy_burn_chance",
          "value": 20
        }
      ]
    },
    "blazing_chalice": {
      "id": "blazing_chalice",
      "name": "炽焰圣杯",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "炽焰圣杯",
      "effectDescription": "敌人![灼烧]层数减少时：有%{35%}概率不减少。",
      "description": "杯中之焰永不熄灭。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "flame_chalice",
        "embers"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.burn999"
      },
      "relicEffects": [
        {
          "type": "preserve_enemy_burn_chance",
          "value": 35
        }
      ]
    },
    "frost_chalice": {
      "id": "frost_chalice",
      "name": "霜冻杯",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "霜冻杯",
      "effectDescription": "敌人![霜冻]层数减少时：有%{20%}概率不减少。",
      "description": "杯中寒霜，永不消融。",
      "relicEffects": [
        {
          "type": "preserve_enemy_frost_chance",
          "value": 20
        }
      ]
    },
    "glacial_chalice": {
      "id": "glacial_chalice",
      "name": "极寒圣杯",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "极寒圣杯",
      "effectDescription": "敌人![霜冻]层数减少时：有%{35%}概率不减少。",
      "description": "圣杯中的寒意可以冻结一切。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "frost_chalice",
        "frost_emblem"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.frost999"
      },
      "relicEffects": [
        {
          "type": "preserve_enemy_frost_chance",
          "value": 35
        }
      ]
    },
    "grace_chalice": {
      "id": "grace_chalice",
      "name": "恩泽圣杯",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "恩泽圣杯",
      "effectDescription": "过量治疗时：获得等同于治疗值%{30%}的![护甲]。",
      "description": "满溢的恩泽，也会凝成守护。",
      "relicEffects": [
        {
          "type": "armor_on_overheal_percent",
          "value": 30
        }
      ]
    },
    "eternal_chalice": {
      "id": "eternal_chalice",
      "name": "永恒圣杯",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "永恒圣杯",
      "effectDescription": "过量治疗时：获得等同于治疗值%{50%}的![护甲]。",
      "description": "恩泽不息，壁垒永存。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "grace_chalice",
        "bulwark_brooch"
      ],
      "relicEffects": [
        {
          "type": "armor_on_overheal_percent",
          "value": 50
        }
      ]
    },
    "ancient_mana_crystal": {
      "id": "ancient_mana_crystal",
      "name": "上古魔晶",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣",
      "image": "上古魔晶",
      "effectDescription": "始终保有至少${1}层![魔力]。",
      "description": "蕴含远古魔力的水晶，永不枯竭。",
      "tags": [
        "magic"
      ],
      "relicEffects": [
        {
          "type": "min_mana_guarantee",
          "value": 1
        }
      ]
    },
    "mana_tide_cluster": {
      "id": "mana_tide_cluster",
      "name": "魔潮晶簇",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "魔潮晶簇",
      "effectDescription": "背包中每装备一件$[魔法]物品，计数${+1}。\n始终保有至少等同于计数的![魔力]。",
      "description": "魔力潮汐。",
      "tags": [
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "ancient_mana_crystal",
        "magic_crystal_core"
      ],
      "counterDisplay": {
        "template": "{count}",
        "color": "text-blue-400"
      },
      "initialPersistentCount": 0,
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.manaOver99"
      },
      "relicEffects": [
        {
          "type": "min_status_guarantee_from_persistent_count",
          "targetTag": "magic",
          "statusType": "mana",
          "value": 0
        }
      ]
    },
    "windwalker_boots": {
      "id": "windwalker_boots",
      "name": "风行之靴",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "风行之靴",
      "effectDescription": "耐力恢复速度提高%{50%}。",
      "description": "轻盈如风，永不疲累。",
      "relicEffects": [
        {
          "type": "stamina_regen_boost",
          "value": 50
        }
      ]
    },
    "abundant_bag": {
      "id": "abundant_bag",
      "name": "丰饶之袋",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "丰饶之袋",
      "effectDescription": "战斗开始时：恢复等同于背包格子数量的生命值。",
      "description": "总有意外之喜。",
      "relicEffects": [
        {
          "type": "battle_start_heal_by_grid",
          "value": 1
        }
      ]
    },
    "harvest_satchel": {
      "id": "harvest_satchel",
      "name": "丰饶锦囊",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "丰饶锦囊",
      "effectDescription": "触发球转满一圈时：恢复等同于背包格子数量的生命值。",
      "description": "幸运缝进袋口。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "abundant_bag",
        "four_leaf_clover"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.backpackFull"
      },
      "relicEffects": [
        {
          "type": "heal_by_grid_on_loop",
          "value": 1
        }
      ]
    },
    "allfruit_seed": {
      "id": "allfruit_seed",
      "name": "万果圣种",
      "type": "relic",
      "relicType": [
        "nonBattle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "万果圣种",
      "effectDescription": "食用$[水果]时：效果数值${+1}。",
      "description": "藏着所有果实的滋味。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.fruitLover"
      },
      "relicEffects": [
        {
          "type": "fruit_effect_value_bonus",
          "value": 1
        }
      ]
    },
    "wayfarer_medal": {
      "id": "wayfarer_medal",
      "name": "行者勋章",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣",
      "image": "行者勋章",
      "effectDescription": "提高等同于背包格子数量的最大耐力。",
      "description": "负重前行。",
      "relicEffects": [
        {
          "type": "max_stamina_by_grid",
          "value": 1
        }
      ]
    },
    "drift_crystal": {
      "id": "drift_crystal",
      "name": "漂移水晶",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "漂移水晶",
      "effectDescription": "触发球转弯时：球速增加${20%}，持续#{0.5}秒（不可叠加）。",
      "description": "弯道超车！",
      "relicEffects": [
        {
          "type": "speed_boost_on_turn",
          "value": 0.2
        }
      ]
    },
    "pain_crystal": {
      "id": "pain_crystal",
      "name": "痛觉水晶",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "痛觉水晶",
      "effectDescription": "失去生命值时：获得${1}层![魔力]。",
      "description": "痛苦凝结为魔力。",
      "tags": [
        "magic"
      ],
      "relicEffects": [
        {
          "type": "mana_on_hp_loss",
          "value": 1
        }
      ]
    },
    "warding_talisman": {
      "id": "warding_talisman",
      "name": "庇命符",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣",
      "image": "庇命符",
      "effectDescription": "失去生命值时：有%{20%}概率获得!{1}层![庇护]。",
      "description": "求神拜佛所得。",
      "relicEffects": [
        {
          "type": "shelter_on_hp_loss_chance",
          "value": 20
        }
      ]
    },
    "wound_badge": {
      "id": "wound_badge",
      "name": "伤痕战徽",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "伤痕战徽",
      "effectDescription": "失去生命值时：获得!{2}层![强力]。",
      "description": "越战越勇。",
      "relicEffects": [
        {
          "type": "strength_on_hp_loss",
          "value": 2
        }
      ]
    },
    "bloodheat_runestone": {
      "id": "bloodheat_runestone",
      "name": "沸血符石",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣",
      "image": "沸血符石",
      "effectDescription": "失去生命值时：有%{50%}概率获得!{1}层![狂热]。",
      "description": "越战越狂。",
      "relicEffects": [
        {
          "type": "frenzy_on_hp_loss_chance",
          "value": 50,
          "value2": 1
        }
      ]
    },
    "soul_shedding_bell": {
      "id": "soul_shedding_bell",
      "name": "离魂古铃",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "离魂古铃",
      "effectDescription": "每失去生命值${10}次：获得!{2}层![灵体]（每场战斗最多触发${10}次）。",
      "description": "灵魂短暂离壳。",
      "counterDisplay": {
        "template": "{count}/10",
        "color": "text-cyan-400"
      },
      "relicEffects": [
        {
          "type": "ethereal_on_hp_loss_count",
          "value": 10,
          "value2": 2,
          "maxTriggers": 10
        }
      ]
    },
    "floor_guardian": {
      "id": "floor_guardian",
      "name": "深渊守卫",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "深渊守卫",
      "effectDescription": "战斗开始时：获得等同于地下层数×${4}的![护甲]。",
      "description": "越深入地牢，防御越强。",
      "relicEffects": [
        {
          "type": "battle_start_armor_by_floor",
          "value": 4
        }
      ]
    },
    "swift_loop_sigil_plus": {
      "id": "swift_loop_sigil_plus",
      "name": "极·速环刻印",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣▣",
      "image": "极速环刻印",
      "effectDescription": "触发球单圈最短用时限制降低${0.8}秒。",
      "description": "火箭般的速度。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "swift_loop_sigil",
        "swift_ring"
      ],
      "relicEffects": [
        {
          "type": "min_ball_loop_time_reduction",
          "value": 0.8
        }
      ]
    },
    "swift_loop_sigil_final": {
      "id": "swift_loop_sigil_final",
      "name": "终·速环刻印",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣▣",
      "image": "终速环刻印",
      "effectDescription": "触发球单圈最短用时限制降低${1}秒。",
      "description": "闪电般的速度。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "swift_loop_sigil_plus",
        "wind_crystal"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.allAscensionClear"
      },
      "relicEffects": [
        {
          "type": "min_ball_loop_time_reduction",
          "value": 1
        }
      ]
    },
    "eagle_eye_scope": {
      "id": "eagle_eye_scope",
      "name": "鹰眼瞄准镜",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣▣",
      "image": "鹰眼瞄准镜",
      "description": "精确锁定远方的目标。",
      "effectDescription": "$[远程]#[武器]伤害!{+20%}。",
      "relicEffects": [
        {
          "type": "ranged_damage_boost",
          "value": 20
        }
      ]
    },
    "sewing_box": {
      "id": "sewing_box",
      "name": "针线盒",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣▣",
      "image": "针线盒",
      "description": "给娃娃们缝上护身符。",
      "effectDescription": "战斗开始时：获得等同于#[娃娃]数量的![灵体]。",
      "relicEffects": [
        {
          "type": "battle_start_ethereal_by_tag",
          "targetTag": "doll"
        }
      ]
    },
    "acceleration_gear": {
      "id": "acceleration_gear",
      "name": "加速齿轮",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "加速齿轮",
      "description": "越转越快。",
      "effectDescription": "每过${0.1}秒球速增加${2%}，转满一圈时重置。",
      "relicEffects": [
        {
          "type": "speed_ramp_per_tick",
          "value": 2
        }
      ]
    },
    "soul_chain": {
      "id": "soul_chain",
      "name": "灵魂锁链",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣▣",
      "image": "灵魂锁链",
      "description": "灵魂相连，同受苦痛。",
      "effectDescription": "受到疲劳伤害时：对全体敌人造成等同数值的$[魔法]伤害。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.fatigueOver100Victory"
      },
      "relicEffects": [
        {
          "type": "fatigue_damage_reflect",
          "value": 1
        }
      ]
    },
    "golden_seed": {
      "id": "golden_seed",
      "name": "黄金树种子",
      "type": "relic",
      "relicType": [
        "battle",
        "nonBattle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "黄金树种子",
      "description": "埋入土中便会生长为黄金树的种子。",
      "effectDescription": "每次使用金币时：有%{30%}概率增加!{1}点最大耐力。",
      "relicEffects": [
        {
          "type": "gold_spend_max_stamina",
          "value": 30
        }
      ]
    },
    "golden_branch": {
      "id": "golden_branch",
      "name": "黄金树枝",
      "type": "relic",
      "relicType": [
        "battle",
        "nonBattle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣\n▣",
      "image": "黄金树枝",
      "description": "从黄金树上折下的树枝，蕴含生机。",
      "effectDescription": "每次使用金币时：有%{50%}概率增加!{1}点最大生命值。",
      "relicEffects": [
        {
          "type": "gold_spend_max_hp",
          "value": 50
        }
      ]
    },
    "golden_tree": {
      "id": "golden_tree",
      "name": "黄金树",
      "type": "relic",
      "relicType": [
        "battle",
        "nonBattle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "黄金树",
      "description": "生命轮回之树。",
      "effectDescription": "每次使用金币时：增加!{1}点最大生命值和!{1}点最大耐力。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "golden_seed",
        "golden_branch"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.ancientWatcherSlain"
      },
      "relicEffects": [
        {
          "type": "gold_spend_max_hp",
          "value": 100
        },
        {
          "type": "gold_spend_max_stamina",
          "value": 100
        }
      ]
    },
    "abyssal_stele": {
      "id": "ABYSSAL_STELE_ITEM_ID",
      "name": "终渊铭碑",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "终渊铭碑",
      "description": "全自动背包·I型",
      "effectDescription": "每隔#{5}秒：触发全部#[武器]一次。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.endlessFloor50"
      },
      "relicEffects": [
        {
          "type": "trigger_all_weapons_interval",
          "value": 5
        }
      ],
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-violet-300"
      }
    },
    "abyssal_command_stele": {
      "id": "ABYSSAL_COMMAND_STELE_ITEM_ID",
      "name": "回渊令碑",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣▣",
      "image": "回渊令碑",
      "description": "全自动背包·II型",
      "effectDescription": "每隔#{3}秒：触发全部#[武器]一次。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "ABYSSAL_STELE_ITEM_ID",
        "decay_tentacle"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.endlessFloor100"
      },
      "relicEffects": [
        {
          "type": "trigger_all_weapons_interval",
          "value": 3
        }
      ],
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-fuchsia-300"
      }
    },
    "abyssal_edict_stele": {
      "id": "ABYSSAL_EDICT_STELE_ITEM_ID",
      "name": "归渊敕碑",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "归渊敕碑",
      "description": "全自动背包·III型",
      "effectDescription": "每隔#{1}秒：触发全部#[武器]一次。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "ABYSSAL_COMMAND_STELE_ITEM_ID",
        "mandrake"
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.endlessFloor200"
      },
      "relicEffects": [
        {
          "type": "trigger_all_weapons_interval",
          "value": 1
        }
      ],
      "counterDisplay": {
        "template": "{count}s",
        "color": "text-pink-200"
      }
    },
    "death_curse_reliquary": {
      "id": "DEATH_CURSE_RELIQUARY_ITEM_ID",
      "name": "断咒灵龛",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "断咒灵龛",
      "description": "妈妈再也不怕我突然暴毙了。",
      "effectDescription": "免疫![咒死]状态。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.firstEndlessEntry"
      },
      "relicEffects": [
        {
          "type": "death_curse_immunity"
        }
      ]
    },
    "battle_mend_ember": {
      "id": "battle_mend_ember",
      "name": "愈战火种",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣",
      "image": "愈战火种",
      "description": "星星之火，可以燎原。",
      "effectDescription": "获得治疗时：获得!{1}层![强力]。",
      "relicEffects": [
        {
          "type": "strength_on_heal",
          "value": 1
        }
      ]
    },
    "soulwash_bell": {
      "id": "soulwash_bell",
      "name": "净魂银铃",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣",
      "image": "净魂银铃",
      "description": "净化灵魂。",
      "effectDescription": "获得治疗时：有%{50%}概率随机移除!{1}层负面状态。",
      "relicEffects": [
        {
          "type": "remove_random_debuff_on_heal_chance",
          "value": 50,
          "value2": 1
        }
      ]
    },
    "arcane_codex": {
      "id": "arcane_codex",
      "name": "奥术宝典",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "奥术宝典",
      "effectDescription": "每装备一件$[魔法]物品，魔法伤害增加!{4%}。",
      "description": "记载着强化魔力的秘法。",
      "tags": [
        "magic"
      ],
      "relicEffects": [
        {
          "type": "magic_damage_per_magic_item",
          "value": 4
        }
      ],
      "counterDisplay": {
        "template": "{count}%",
        "color": "text-blue-400"
      },
      "initialPersistentCount": 0
    },
    "thorn_king_crown": {
      "id": "thorn_king_crown",
      "name": "棘王冠",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣▣",
      "image": "棘王冠",
      "effectDescription": "敌人受到的![荆棘]伤害翻倍。",
      "description": "肯定不是给人用的。",
      "relicEffects": [
        {
          "type": "thorns_damage_multiplier",
          "value": 2
        }
      ]
    },
    "thorn_king_diadem": {
      "id": "thorn_king_diadem",
      "name": "棘王冕",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "epic",
      "shapePattern": "▣▣",
      "image": "棘王冕",
      "effectDescription": "敌人受到的![荆棘]伤害翻三倍。",
      "description": "王冠之上，再长一层刺。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "thorn_king_crown",
        "rose_brooch"
      ],
      "relicEffects": [
        {
          "type": "thorns_damage_multiplier",
          "value": 3
        }
      ]
    },
    "thorn_emperor_crown": {
      "id": "thorn_emperor_crown",
      "name": "棘帝冠",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣▣",
      "image": "棘帝冠",
      "effectDescription": "敌人受到的![荆棘]伤害翻五倍。",
      "description": "荆棘加冕，万毒臣服。",
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "thorn_king_diadem",
        "poison_mist_rose"
      ],
      "relicEffects": [
        {
          "type": "thorns_damage_multiplier",
          "value": 5
        }
      ]
    },
    "blood_thorn_king_seal": {
      "id": "blood_thorn_king_seal",
      "name": "血棘王印",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "血棘王印",
      "effectDescription": "失去生命值时：获得等同失去值的![荆棘]。",
      "description": "以血铸印，荆棘为冕。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.thornsOver99"
      },
      "relicEffects": [
        {
          "type": "thorns_on_hp_loss",
          "value": 1
        }
      ]
    },
    "spring_moss_knot": {
      "id": "spring_moss_knot",
      "name": "回春苔结",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "▣",
      "image": "回春苔结",
      "effectDescription": "疗愈结算触发时：有%{20%}概率获得!{1}层![庇护]。",
      "description": "庇护之奶。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.regenerationOver99"
      },
      "relicEffects": [
        {
          "type": "shelter_on_regeneration_heal_chance",
          "value": 20,
          "value2": 1
        }
      ]
    },
    "gleam_seedstone": {
      "id": "gleam_seedstone",
      "name": "盈辉胎石",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "盈辉胎石",
      "effectDescription": "获得正面状态时：额外增加!{1}层，计数${+1}。\n计数满${999}时：变形成@[盈辉圣石]。",
      "description": "积微成著。",
      "maxPersistentCount": 999,
      "counterDisplay": {
        "template": "{count}/999",
        "color": "text-amber-300"
      },
      "initialPersistentCount": 0,
      "counterConfig": {
        "type": "persistent",
        "displayMode": "current_over_max",
        "maxCount": 999,
        "resetOnMax": false,
        "onMaxEffects": []
      },
      "transformations": [
        {
          "targetItemId": "gleam_sacred_stone",
          "condition": {
            "type": "persistent_count_at_least",
            "count": 999
          }
        }
      ],
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.itemCounterOver999"
      },
      "relicEffects": [
        {
          "type": "positive_status_bonus_stack",
          "value": 1
        },
        {
          "type": "positive_status_gain_counter",
          "value": 1
        }
      ]
    },
    "gleam_sacred_stone": {
      "id": "gleam_sacred_stone",
      "name": "盈辉圣石",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "▣",
      "image": "盈辉圣石",
      "effectDescription": "获得正面状态时：有%{50%}概率获得双倍。",
      "description": "让祝福更上一层。",
      "noShop": true,
      "noDirectObtain": true,
      "relicEffects": [
        {
          "type": "positive_status_double_chance",
          "value": 50
        }
      ]
    },
    "mage_cert": {
      "id": "mage_cert",
      "name": "法师证明",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "special",
      "shapePattern": "▣",
      "image": "法师证明",
      "effectDescription": "消耗![魔力]时：有%{50%}概率获得!{1}层![疗愈]。",
      "description": "由游方法师认可的秘法凭证。",
      "tags": [
        "magic"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "relicEffects": [
        {
          "type": "regen_on_mana_consume",
          "value": 50,
          "value2": 1
        }
      ]
    },
    "mana_anchor": {
      "id": "mana_anchor",
      "name": "魔力铭刻",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "魔力铭刻",
      "effectDescription": "![魔力]状态不再会被敌人驱散。",
      "description": "刻入灵魂的魔力，任何外力都无法抹除。",
      "tags": [
        "magic"
      ],
      "relicEffects": [
        {
          "type": "mana_purify_immunity",
          "value": 1
        }
      ]
    },
    "holy_fire_mark": {
      "id": "holy_fire_mark",
      "name": "圣火印记",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "圣火印记",
      "description": "疗愈的火焰啊。",
      "effectDescription": "敌人触发![灼烧]结算时：获得!{2}层![疗愈]。",
      "relicEffects": [
        {
          "type": "heal_on_burn_tick",
          "value": 2
        }
      ]
    },
    "ember_life_casket": {
      "id": "ember_life_casket",
      "name": "余烬命匣",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣\n▣",
      "image": "余烬命匣",
      "description": "烧尽的余温滋养生命。",
      "effectDescription": "敌人触发![灼烧]结算时：最大生命值!{+1}。",
      "relicEffects": [
        {
          "type": "max_hp_on_burn_tick",
          "value": 1
        }
      ]
    },
    "affliction_brand": {
      "id": "affliction_brand",
      "name": "苦痛烙印",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣",
      "image": "苦痛烙印",
      "description": "苦痛化为利刃。",
      "effectDescription": "对敌人施加负面状态时：造成等同层数的#[物理]伤害。",
      "relicEffects": [
        {
          "type": "status_apply_physical_damage",
          "value": 1
        }
      ]
    },
    "frost_heart": {
      "id": "frost_heart",
      "name": "霜心",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣",
      "image": "霜心",
      "effectDescription": "![霜冻]状态触发时：获得!{1}层![疗愈]。",
      "description": "以冰凝心，寒中取暖。",
      "relicEffects": [
        {
          "type": "regen_on_frost_hit",
          "value": 1
        }
      ]
    },
    "frost_prism": {
      "id": "frost_prism",
      "name": "霜棱镜",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣▣",
      "image": "霜棱镜",
      "effectDescription": "触发球转弯时：对随机敌人施加!{1}层![霜冻]。",
      "description": "折射寒光，无处可藏。",
      "relicEffects": [
        {
          "type": "frost_on_turn",
          "value": 1
        }
      ]
    },
    "ember_corner_flint": {
      "id": "ember_corner_flint",
      "name": "折焰燧石",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "▣▣",
      "image": "折焰燧石",
      "description": "每一次转向都会擦出一线火星。",
      "effectDescription": "触发球转弯时：对随机敌人施加!{1}层![灼烧]。",
      "relicEffects": [
        {
          "type": "burn_on_turn",
          "value": 1
        }
      ]
    },
    "corner_badge": {
      "id": "corner_badge",
      "name": "转角战徽",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "special",
      "shapePattern": "\n▣",
      "image": "转角战徽",
      "effectDescription": "触发球转弯时：获得!{1}层![强力]。",
      "description": "每一次转向，都是下一击的蓄势。",
      "noShop": true,
      "noDirectObtain": true,
      "relicEffects": [
        {
          "type": "strength_on_turn",
          "value": 1
        }
      ]
    },
    "permafrost_core": {
      "id": "permafrost_core",
      "name": "永冻核心",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "legendary",
      "shapePattern": "\n▣",
      "image": "永冻核心",
      "effectDescription": "所有![霜冻]施加量${+1}层。",
      "description": "万年不化的冰核，蕴含着永恒的寒意。",
      "relicEffects": [
        {
          "type": "frost_apply_bonus",
          "value": 1
        }
      ]
    },
    "stasis_ice_core": {
      "id": "stasis_ice_core",
      "name": "滞时冰核",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣",
      "image": "滞时冰核",
      "effectDescription": "![凝滞]状态的敌人攻击和技能冷却减慢${50%}。",
      "description": "越挣扎越迟缓。",
      "relicEffects": [
        {
          "type": "slow_speed_multiplier",
          "value": 0.5
        }
      ]
    },
    "glacier_tear": {
      "id": "glacier_tear",
      "name": "冰河之泪",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣",
      "image": "冰河之泪",
      "effectDescription": "施加![霜冻]时：有${30%}概率同时施加!{1}层![凝滞]。",
      "description": "冰河消融时的最后一滴泪，冷意刺骨入髓。",
      "relicEffects": [
        {
          "type": "slow_on_frost_apply",
          "value": 30
        }
      ]
    },
    "fracture_tuning_fork": {
      "id": "fracture_tuning_fork",
      "name": "裂拍音叉",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "裂拍音叉",
      "effectDescription": "敌人被![打断]时：施加!{1}层![凝滞]。",
      "description": "打断敌人的节奏。",
      "relicEffects": [
        {
          "type": "slow_on_interrupt",
          "value": 1
        }
      ]
    },
    "seal_ring": {
      "id": "seal_ring",
      "name": "封印之环",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "common",
      "shapePattern": "\n▣▣",
      "image": "封印之环",
      "effectDescription": "近战攻击命中敌人时：${30%}概率施加!{1}层![禁疗]。",
      "description": "施加破伤风。",
      "relicEffects": [
        {
          "type": "heal_block_on_melee_hit",
          "value": 30
        }
      ]
    },
    "battle_mending_heart": {
      "0": "a",
      "1": "d",
      "2": "v",
      "3": "e",
      "4": "n",
      "5": "t",
      "6": "u",
      "7": "r",
      "8": "e",
      "9": "r",
      "10": "O",
      "11": "n",
      "12": "l",
      "13": "y",
      "id": "battle_mending_heart",
      "name": "战愈之心",
      "type": "relic",
      "relicType": [
        "battle"
      ],
      "rarity": "rare",
      "shapePattern": "\n▣",
      "image": "战愈之心",
      "effectDescription": "$[近战]武器攻击命中敌人时：有%{50%}概率获得!{1}层![疗愈]。",
      "description": "近身交锋，治疗自己。",
      "relicEffects": [
        {
          "type": "regeneration_on_melee_hit_chance",
          "value": 50,
          "value2": 1
        }
      ]
    }
  },
  "ConsumableItems": {
    "health_potion_small": {
      "id": "health_potion_small",
      "name": "生命药水",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "生命药水",
      "effectDescription": "使用后：恢复%{10%}生命值。",
      "description": "居家常备小血瓶。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "heal",
          "value": 10,
          "isPercent": true
        }
      ]
    },
    "advanced_health_potion": {
      "id": "advanced_health_potion",
      "name": "高阶生命药水",
      "type": "consumable",
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "高阶生命药水",
      "effectDescription": "使用后：恢复%{30%}生命值。",
      "description": "浓缩的才是精华。",
      "tags": [
        "potion"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "health_potion_small",
        "health_potion_small"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "heal",
          "value": 30,
          "isPercent": true
        }
      ]
    },
    "premium_health_potion": {
      "id": "premium_health_potion",
      "name": "特级生命药水",
      "type": "consumable",
      "rarity": "epic",
      "shapePattern": "▣",
      "image": "特级生命药水",
      "effectDescription": "使用后：恢复%{100%}生命值。",
      "description": "传说中的万灵药。",
      "tags": [
        "potion"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "recipe": [
        "advanced_health_potion",
        "advanced_health_potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "heal",
          "value": 100,
          "isPercent": true
        }
      ]
    },
    "poison_potion": {
      "id": "poison_potion",
      "name": "剧毒药水",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "剧毒药水",
      "effectDescription": "使用后：对目标施加%{4}层![中毒]。",
      "description": "好想尝尝味道啊。",
      "tags": [
        "potion",
        "poison"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "all",
      "consumableEffects": [
        {
          "type": "add_player_status",
          "statusType": "poison",
          "statusStacks": 4
        }
      ]
    },
    "gold_pouch": {
      "id": "gold_pouch",
      "name": "钱袋",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "钱袋",
      "effectDescription": "使用后：获取${金币}。",
      "description": "叮叮当当。",
      "noShop": true,
      "noDirectObtain": true,
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "add_gold",
          "value": 0
        }
      ],
      "counterDisplay": {
        "template": "{count}g",
        "color": "text-amber-400"
      }
    },
    "banana": {
      "id": "banana",
      "name": "香蕉",
      "type": "consumable",
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "香蕉",
      "effectDescription": "使用后：每场战斗开始时获得!{2}层![强力]。",
      "description": "BANANA！",
      "tags": [
        "fruit"
      ],
      "consumableUsage": "non_battle",
      "consumableEffects": [
        {
          "type": "add_permanent_battle_start_status",
          "statusType": "strength",
          "statusStacks": 2
        }
      ]
    },
    "apple": {
      "id": "apple",
      "name": "苹果",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "苹果",
      "effectDescription": "使用后：提高!{5}点最大生命值。",
      "description": "一天一苹果，死亡远离我。",
      "tags": [
        "fruit"
      ],
      "consumableUsage": "non_battle",
      "consumableEffects": [
        {
          "type": "increase_max_hp",
          "value": 5
        }
      ]
    },
    "moss_remedy": {
      "id": "moss_remedy",
      "name": "苔药",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "苔药",
      "effectDescription": "使用后：随机移除一个负面状态。",
      "description": "随手摘的苔藓，揉一揉。",
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "remove_random_negative_status"
        }
      ]
    },
    "mushroom_soup": {
      "id": "mushroom_soup",
      "name": "蘑菇汤",
      "type": "consumable",
      "rarity": "epic",
      "shapePattern": "▣",
      "image": "蘑菇汤",
      "effectDescription": "使用后：提高!{4}点最大耐力。",
      "description": "此汤承诺，没有一个蘑菇人受到伤害。",
      "unlock": {
        "type": "achievement",
        "conditionKey": "itemUnlock.conditions.sporeAbsorb20"
      },
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "increase_max_stamina",
          "value": 4
        }
      ]
    },
    "poison_apple": {
      "id": "poison_apple",
      "name": "毒苹果",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "毒苹果",
      "effectDescription": "使用后：施加%{10}层![中毒]。",
      "description": "差评(1): 白雪公主",
      "tags": [
        "fruit"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "consumableUsage": "non_battle",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "add_player_status",
          "statusType": "poison",
          "statusStacks": 10
        }
      ],
      "recipe": [
        "apple",
        "poison_potion"
      ]
    },
    "pineapple": {
      "id": "pineapple",
      "name": "菠萝",
      "type": "consumable",
      "rarity": "rare",
      "shapePattern": "\n▣\n▣",
      "image": "菠萝",
      "effectDescription": "使用后：每场战斗开始时获得!{2}层![活力]。",
      "description": "如果可以和披萨合成就好了。",
      "tags": [
        "fruit"
      ],
      "consumableUsage": "non_battle",
      "consumableEffects": [
        {
          "type": "add_permanent_battle_start_status",
          "statusType": "vitality",
          "statusStacks": 2
        }
      ]
    },
    "blueberry": {
      "id": "blueberry",
      "name": "蓝莓",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "蓝莓",
      "effectDescription": "使用后：每场战斗开始时获得!{2}层![魔力]。",
      "description": "单纯喜欢吃才买来吃的。",
      "tags": [
        "fruit"
      ],
      "consumableUsage": "non_battle",
      "consumableEffects": [
        {
          "type": "add_permanent_battle_start_status",
          "statusType": "mana",
          "statusStacks": 2
        }
      ]
    },
    "dragon_fruit": {
      "id": "dragon_fruit",
      "name": "火龙果",
      "type": "consumable",
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "火龙果",
      "effectDescription": "使用后：每场战斗开始时获得!{2}层![狂热]。",
      "description": "吃完能喷火吗？我不知道。",
      "tags": [
        "fruit"
      ],
      "consumableUsage": "non_battle",
      "consumableEffects": [
        {
          "type": "add_permanent_battle_start_status",
          "statusType": "frenzy",
          "statusStacks": 2
        }
      ]
    },
    "lemon": {
      "id": "lemon",
      "name": "柠檬",
      "type": "consumable",
      "rarity": "epic",
      "shapePattern": "▣",
      "image": "柠檬",
      "effectDescription": "使用后：每场战斗开始时获得!{2}层![庇护]。",
      "description": "酸到敌人都不想靠近。",
      "tags": [
        "fruit"
      ],
      "consumableUsage": "non_battle",
      "consumableEffects": [
        {
          "type": "add_permanent_battle_start_status",
          "statusType": "shelter",
          "statusStacks": 2
        }
      ]
    },
    "strawberry": {
      "id": "strawberry",
      "name": "草莓",
      "type": "consumable",
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "草莓",
      "effectDescription": "使用后：每场战斗开始时获得!{2}层![疗愈]。",
      "description": "即便没有效果也想买来吃。",
      "tags": [
        "fruit"
      ],
      "consumableUsage": "non_battle",
      "consumableEffects": [
        {
          "type": "add_permanent_battle_start_status",
          "statusType": "regeneration",
          "statusStacks": 2
        }
      ]
    },
    "durian": {
      "id": "durian",
      "name": "榴莲",
      "type": "consumable",
      "rarity": "special",
      "shapePattern": "\n▣▣\n▣▣",
      "image": "榴莲",
      "effectDescription": "使用后：每场战斗开始时获得!{5}层![灵体]。",
      "description": "闻着像诅咒，吃着像祝福。",
      "tags": [
        "fruit"
      ],
      "noShop": true,
      "noDirectObtain": true,
      "consumableUsage": "non_battle",
      "consumableEffects": [
        {
          "type": "add_permanent_battle_start_status",
          "statusType": "ethereal",
          "statusStacks": 5
        }
      ]
    },
    "purify_potion": {
      "id": "purify_potion",
      "name": "净化药水",
      "type": "consumable",
      "rarity": "epic",
      "shapePattern": "\n▣\n▣",
      "image": "净化药水",
      "effectDescription": "使用后：移除所有负面状态。",
      "description": "以圣光之名。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "clear_negative_status"
        }
      ]
    },
    "stamina_potion": {
      "id": "stamina_potion",
      "name": "耐力药水",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "耐力药水",
      "effectDescription": "使用后：获得!{8}层![活力]。",
      "description": "广告词：活力满满，超长待机。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "add_player_status",
          "statusType": "vitality",
          "statusStacks": 8
        }
      ]
    },
    "holy_potion": {
      "id": "holy_potion",
      "name": "神圣药水",
      "type": "consumable",
      "rarity": "epic",
      "shapePattern": "▣",
      "image": "神圣药水",
      "effectDescription": "使用后：获得!{3}层![庇护]。",
      "description": "理论上比防晒霜有效。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "add_player_status",
          "statusType": "shelter",
          "statusStacks": 3
        }
      ]
    },
    "strength_potion": {
      "id": "strength_potion",
      "name": "力量药水",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "力量药水",
      "effectDescription": "使用后：获得!{8}层![强力]。",
      "description": "嘴上说不要，身体很诚实。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "add_player_status",
          "statusType": "strength",
          "statusStacks": 8
        }
      ]
    },
    "mana_potion": {
      "id": "mana_potion",
      "name": "魔力药水",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "魔力药水",
      "effectDescription": "使用后：获得!{10}层![魔力]。",
      "description": "蓝条充值卡。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "add_player_status",
          "statusType": "mana",
          "statusStacks": 10
        }
      ]
    },
    "healing_potion": {
      "id": "healing_potion",
      "name": "疗愈药水",
      "type": "consumable",
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "疗愈药水",
      "effectDescription": "使用后：获得!{5}层![疗愈]。",
      "description": "比创可贴好用多了。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "add_player_status",
          "statusType": "regeneration",
          "statusStacks": 5
        }
      ]
    },
    "fire_bomb": {
      "id": "fire_bomb",
      "name": "燃烧瓶",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "燃烧瓶",
      "effectDescription": "对目标敌人施加!{10}层![灼烧]。",
      "description": "简单粗暴，点火就扔。",
      "consumableUsage": "battle_only",
      "consumableUseTarget": "enemy",
      "consumableEffects": [
        {
          "type": "add_player_status",
          "statusType": "burn",
          "statusStacks": 10
        }
      ]
    },
    "stun_bomb": {
      "id": "stun_bomb",
      "name": "眩晕弹",
      "type": "consumable",
      "rarity": "rare",
      "shapePattern": "▣",
      "image": "眩晕弹",
      "effectDescription": "对目标敌人施加!{4}层![眩晕]。",
      "description": "闪光！",
      "triggerSoundEffect": "bo",
      "consumableUsage": "battle_only",
      "consumableUseTarget": "enemy",
      "consumableEffects": [
        {
          "type": "add_player_status",
          "statusType": "stun",
          "statusStacks": 4
        }
      ]
    },
    "purify_curse_potion": {
      "id": "purify_curse_potion",
      "name": "祛咒药水",
      "type": "consumable",
      "rarity": "epic",
      "shapePattern": "▣",
      "image": "祛咒药水",
      "effectDescription": "使用后：移除![咒死]状态。",
      "description": "我建议你0.5倍战斗速度。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "remove_specific_status",
          "statusType": "death_curse"
        }
      ]
    },
    "antidote_potion": {
      "id": "antidote_potion",
      "name": "解毒药水",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "解毒药水",
      "effectDescription": "使用后：移除![中毒]状态。",
      "description": "苦口良药，百毒不侵。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "remove_specific_status",
          "statusType": "poison"
        }
      ]
    },
    "burn_salve": {
      "id": "burn_salve",
      "name": "清凉药膏",
      "type": "consumable",
      "rarity": "common",
      "shapePattern": "▣",
      "image": "清凉药膏",
      "effectDescription": "使用后：移除![灼烧]状态。",
      "description": "涂上之后凉飕飕的。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "remove_specific_status",
          "statusType": "burn"
        }
      ]
    },
    "dispel_elixir": {
      "id": "dispel_elixir",
      "name": "万象解封药",
      "type": "consumable",
      "rarity": "epic",
      "shapePattern": "▣",
      "image": "万象解封药",
      "effectDescription": "使用后：解除背包中所有物品的负面状态（封印、腐蚀）。",
      "description": "打碎一切枷锁。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "clear_item_statuses"
        }
      ]
    },
    "ethereal_elixir": {
      "id": "ethereal_elixir",
      "name": "灵体秘药",
      "type": "consumable",
      "rarity": "epic",
      "shapePattern": "▣",
      "image": "灵体秘药",
      "effectDescription": "使用后：获得!{3}层![灵体]（免疫一切伤害，每秒衰减1层）。",
      "description": "片刻的永恒。",
      "tags": [
        "potion"
      ],
      "consumableUsage": "always",
      "consumableUseTarget": "player",
      "consumableEffects": [
        {
          "type": "add_player_status",
          "statusType": "ethereal",
          "statusStacks": 3
        }
      ]
    }
  }
};
