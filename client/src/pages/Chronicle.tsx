import { useEffect, useState } from "react";
import { ChevronDown, ContactRound, Flame, Hammer, Maximize2, Music2, ScrollText, Users, X } from "lucide-react";
import "./Chronicle.css";

type Illustration = { src: string; alt: string; caption: string };

type Section = {
  id: string;
  numeral: string;
  title: string;
  paragraphs: string[];
  illustration?: Illustration;
  illustrations?: Illustration[];
  pullQuote?: string;
  pullQuoteAfter?: number;
  vow?: string[];
  closing?: string;
};

type LightboxImage = {
  src: string;
  alt: string;
  caption?: string;
};

type PartyMember = {
  name: string;
  ancestry: string;
  className: string;
  detail: string;
  image: string;
  alt: string;
};

type StoryCharacter = {
  name: string;
  role: string;
  detail: string;
  relationship: string;
  tag: string;
  image?: string;
  alt?: string;
};

const partyMembers: PartyMember[] = [
  {
    name: "哈爾丁・鎮爐",
    ancestry: "矮人",
    className: "牧師・生命領域",
    detail: "為了凡達林與我們的礦坑而留下。",
    image: "/manus-storage/pasted_file_hjcLGu_image_c4236837.png",
    alt: "哈爾丁・鎮爐，穿著鏈甲並持有鳶型盾牌的矮人牧師",
  },
  {
    name: "瓦里斯",
    ancestry: "高等精靈",
    className: "獵人遊俠",
    detail: "沉默而敏銳的森林追蹤者。",
    image: "/manus-storage/varis_character_reference_7caa19fa.png",
    alt: "瓦里斯，身披綠色斗篷並持長弓的高等精靈遊俠",
  },
  {
    name: "謝里",
    ancestry: "高等精靈",
    className: "知識吟遊詩人",
    detail: "以歌謠、故事與見聞保存世界的記憶。",
    image: "/manus-storage/syeri_character_reference_v2_f74ede00.png",
    alt: "謝里，抱著魯特琴的高等精靈知識吟遊詩人",
  },
  {
    name: "帕克",
    ancestry: "半獸人",
    className: "心靈戰士",
    detail: "把意志化為力量，站在隊伍最前方。",
    image: "/manus-storage/park_character_reference_c27f0a8f.png",
    alt: "帕克，紅髮綠膚並穿著紅黑鎧甲的半獸人心靈戰士",
  },
];

const storyCharacters: StoryCharacter[] = [
  {
    name: "奧圖格",
    role: "井底居民・特別人物",
    detail: "牠替凡達林處理著其他人不願碰的污物，也許已經把礦坑當成新的棲身之處。",
    relationship: "哈爾丁與隊伍：從誤會中的衝突轉為接納；如今被視為凡達林的一員。",
    tag: "凡達林的污物清理者",
    image: "/manus-storage/our_phandalin_otyugh_redrawn_76ebbec6.png",
    alt: "奧圖格在凡達林井底的污水中活動",
  },
  {
    name: "赫約爾達克．空盔",
    role: "佐祖拉之憩・失落的矮人",
    detail: "曾被奪心魔封在黑色瑪瑙陶罐中的矮人採礦隊長。他只說了一句「嘿，矮人，幫我。」在謎題解開後重新獲得身體，並帶隊伍找到符文牆後的金庫與遺物。",
    relationship: "哈爾丁：把他視為先獲救的同胞，而不是可以利用的工具；謝里：解開陶罐謎題；全隊：協助他重新回到世界。",
    tag: "從陶罐中獲救的同胞",
    image: "/manus-storage/pasted_file_w0wuYC_image_34af8e1e.png",
    alt: "赫約爾達克．空盔，身軀灰藍、長著淡藍晶體鬍鬚的矮人亡者",
  },
  {
    name: "果園哥布林",
    role: "艾德馬斯先生的果園・新居民",
    detail: "帶著紫色靈能、原本奉盧克希德之命到果園找食物的哥布林。在被制伏後，他選擇留下來工作，而不是繼續成為凡達林的威脅。",
    relationship: "哈爾丁：阻止隊伍殺死他，給他留下來的機會；隊伍：從敵人變成需要觀察與協助的共同體成員。工作安排：吃一顆蘋果，就採十顆放進推車。",
    tag: "紫色靈能・果園新工",
  },
  {
    name: "加拉埃爾",
    role: "中央廣場・幸運石神社",
    detail: "幸運石神社的修女。在神社一角被碰塌後出來查看，接受哈爾丁的道歉，並告訴他酒館裡有矮人同胞。",
    relationship: "哈爾丁：接受他的道歉，成為他在凡達林最早遇見的善意人物之一。",
    tag: "幸運石神社的修女",
    image: "/manus-storage/galael_portrait_cropped_c72b8df6.png",
    alt: "加拉埃爾，幸運石神社的修女頭像",
  },
  {
    name: "格溫",
    role: "凡達林酒館",
    detail: "在酒館裡講述矮人堡壘的故事，讓哈爾丁得知凡達林東北方有一座名為「佐祖拉之憩」的要塞。",
    relationship: "哈爾丁：提供前往佐祖拉之憩的關鍵消息，成為矮人家園線索的引路人。",
    tag: "堡壘故事的講述者",
    image: "/manus-storage/gwen_portrait_cropped_91094263.png",
    alt: "格溫，凡達林酒館裡講述堡壘故事的人",
  },
  {
    name: "塔瑪拉",
    role: "凡達林酒館",
    detail: "托布倫的女兒。目前已知她與托布倫的父女關係。",
    relationship: "哈爾丁：透過托布倫與石丘旅館連結在一起；她是凡達林日常生活中的一名年輕居民。",
    tag: "托布倫之女",
    image: "/manus-storage/tamara_portrait_cropped_3437110f.png",
    alt: "塔瑪拉，托布倫的女兒頭像",
  },
  {
    name: "酒館裡的矮人同胞",
    role: "凡達林酒館",
    detail: "他們告訴哈爾丁，鎮上沒有摩拉丁神殿，而神殿或許位於礦坑之中。",
    relationship: "哈爾丁：在異鄉遇見的矮人同胞；他們的消息讓他決定追尋佐祖拉之憩與失落的神殿。",
    tag: "凡達林的同胞",
  },
];

const sections: Section[] = [
  {
    id: "arrival",
    numeral: "一",
    title: "從柏德之門來到凡達林",
    paragraphs: [
      "我從柏德之門來到凡達林。剛到鎮上時，我對這裡幾乎一無所知。來到一個陌生的地方，我首先想找的自然是神殿，或至少是一處能夠向摩拉丁祈禱、詢問消息的地方。",
      "我在鎮子的中央廣場看見了一座小小的石製神殿。那座神殿看起來像是剛堆起來不久。它不像我熟悉的矮人神殿那樣，有整齊的石柱、厚重的拱頂與精確接合的石磚，反而像是由一堆亂石匆忙堆疊而成，勉強維持著神殿的樣子。",
      "我注意到其中一塊石頭放得歪歪的。一座神殿的基礎不能歪斜。於是我伸手想把那塊石頭喬正，沒想到才剛碰到它，旁邊的一角便整個塌了下來。",
      "那聲響引出了屋內的修女。我立刻向她道歉，告訴她我原本只是想把石頭扶正，並沒有破壞神殿的意思。幸好她接受了我的道歉，也原諒了我。",
      "修女告訴我，旁邊的酒館裡有矮人同胞。於是我便朝酒館的方向走去。",
    ],
    illustration: {
      src: "/manus-storage/our_phandalin_illustration_shrine_v6_55fb2b58.png",
      alt: "凡達林中央廣場上由亂石堆成的小型石製神殿與修女",
      caption: "凡達林中央廣場上的石製神殿",
    },
  },
  {
    id: "companions",
    numeral: "二",
    title: "在酒館找到同胞",
    paragraphs: [
      "才剛走到酒館門口，幾名陌生人便從我身後向我打了招呼。他們把我引進酒館，並介紹我認識裡面的矮人同胞。那時候，他們還不是我的隊友；我只是剛到凡達林的陌生矮人，而他們是一群願意帶我去見同胞、也願意回答我問題的人。",
      "我向酒館裡的矮人詢問摩拉丁神殿的位置。得到的答案讓我有些意外。凡達林鎮上沒有摩拉丁神殿。他們告訴我，神殿應該在礦坑裡。",
      "就在我聽見這句話的時候，背在身旁的盾牌忽然透出一縷神聖的光芒。那光芒並不刺眼，卻像是從盾牌深處被喚醒，沿著摩拉丁的聖徽一閃而過，隨即恢復平靜。我不知道那是否真的是神蹟，但這個徵兆讓我想起了曾經得到的神諭——摩拉丁似乎正在把我引向某個尚未完成的答案。若神殿真的位於礦坑之中，那麼這道光芒，也許就是祂給我的方向。那一刻，我忍不住高舉盾牌，大喊：「這是摩拉丁給我們的指引！」",
      "我也從那群陌生人的談話中得知，他們來到凡達林並不只是為了閒逛或尋找報酬。他們正在幫助城鎮清理威脅，接下來也準備前往井底，處理那裡的怪物。",
      "聽到這裡，我知道我們有著相同的目標。他們願意為凡達林清理威脅，也願意為這座城鎮出力。對我來說，這就已經足夠了。",
      "凡達林是我們矮人的城鎮，礦坑也是我們留下的東西。既然鎮上有威脅，而礦坑裡又可能藏著摩拉丁的神殿，我便和我的新隊友一同前往井底。",
    ],
    illustrations: [
      {
        src: "/manus-storage/our_phandalin_tavern_syeri_handshake_v3_88291186.png",
        alt: "哈爾丁在凡達林酒館與瓦里斯、謝里和帕克初次相遇",
        caption: "在酒館裡，陌生人第一次向我伸出手",
      },
      {
        src: "/manus-storage/our_phandalin_divine_shield_complete_party_5f254fcb.png",
        alt: "哈爾丁在旅店高舉發出神聖光芒的盾牌，宣告這是摩拉丁給予的指引",
        caption: "這是摩拉丁給我們的指引",
      },
    ],
    pullQuote: "從我知道他們也在幫助凡達林的那一刻起，他們就是我的隊友。",
    pullQuoteAfter: 3,
  },
  {
    id: "otyugh",
    numeral: "三",
    title: "井底的奧圖格",
    paragraphs: [
      "我們在井底遇到了一隻奧圖格。牠住在污水與髒污之中，以腐物與垃圾為食。牠的外貌稱不上好看，身上也散發著一般人不願靠近的氣味。當時我們並不知道牠究竟想做什麼，雙方便很快發生了衝突。",
      "我們在衝突中擊倒了奧圖格。然而，事情並沒有因此結束。",
      "在牠倒下之後，我們發現似乎可以和牠溝通。牠好像聽得懂矮人語，因此我們試著和牠交談。從交談中，我們才知道奧圖格並不是想傷害凡達林，也不是故意要攻擊我們。牠只是想吃東西。",
      "是我們闖進了牠覓食的地方，干擾了牠原本正在做的事。對牠而言，我們才是突然闖入、打斷牠進食的人。這讓我重新看待眼前這隻生物。",
      "牠的模樣或許令人不適，牠生活的地方也不是一般人願意靠近的地方，但牠只是用自己的方式活著，也替凡達林處理著其他人不願意碰的污物。我原本以為自己是來清除城鎮的威脅，卻在井底發現，我們也可能只是打擾了另一個居民生活的外來者。",
    ],
    illustration: {
      src: "/manus-storage/our_phandalin_otyugh_party_park_corrected_bf2d6a07.png",
      alt: "四名冒險者在凡達林井底面對奧圖格",
      caption: "井底的奧圖格：一場起於誤會的衝突",
    },
  },
  {
    id: "mine",
    numeral: "四",
    title: "崩塌的礦坑",
    paragraphs: [
      "在與奧圖格溝通之後，我們繼續查看井底的情況。在井底的北方，我們發現了一處被崩塌岩石掩埋的礦坑。那裡原本似乎有一條通往更深處的道路，只是被落石與泥土封閉了。",
      "我們合力挖開了崩塌的入口。入口後的通道先往北方延伸，之後又轉向東方。這個方向讓我們提高了警覺，因為從凡達林的位置來看，東北方正是矮人可能留下重要建築的方向。",
      "奧圖格看見被挖開的洞口後，便爬了進去。牠很快就消失在礦坑深處。我不知道牠是把那裡當成了新的棲身之處，還是在裡面察覺到了什麼，但至少可以確定，牠並沒有離開這片地下通道。",
      "我們決定先回凡達林休息、補充物資，隔天再回到井底，繼續探索這座重新開啟的礦坑。",
    ],
    illustration: {
      src: "/manus-storage/our_phandalin_mine_syeri_v2_98b86d48.png",
      alt: "奧圖格爬進四名冒險者挖開的崩塌礦坑通道",
      caption: "崩塌的礦坑重新露出通往東方的道路",
    },
  },
  {
    id: "shrine",
    numeral: "五",
    title: "神殿與盔甲",
    paragraphs: [
      "從井裡出來後，隊友們便去補充物資。我摸了摸自己的口袋，裡面的錢已經所剩不多。看來在再次前往礦坑之前，我沒有太多餘裕可以購買東西。",
      "於是我回到了中央廣場。我再次看向那座小小的石製神殿。第一次見到它時，我只覺得那是一堆剛被堆起來、結構歪斜的石頭。可是這一次，我看得更加仔細，也終於察覺到那座神殿真正的異樣。那不是普通的石頭。",
      "那座小小的神殿，是用氣運堆積而成的。每一塊石頭都帶著某種好運，正是那些看不見的力量，將石頭一塊一塊堆疊起來，讓它們勉強維持著神殿的形狀。它看起來簡陋、歪斜，甚至像是隨時都可能倒塌。但那不代表它沒有力量。",
      "相反地，也許正因為每一塊石頭都承載著不同的好運，它才會以這種方式存在於廣場中央。只是這樣的神殿，並不是我目前能夠修復的東西。我不知道該如何鍛造氣運，也不知道該用什麼材料補足它缺失的部分。所以這一次，我沒有再伸手去碰它。",
      "我在廣場旁坐了下來，開始清理自己的盔甲。鏈甲上沾著從井底帶出的灰塵與污泥。我用布一片一片擦過那些金屬環，將能擦掉的髒污清理乾淨，再仔細檢查那些已經出現磨損的地方。這是我現在能做的事。",
      "我還修不好那座神殿，也沒有足夠的錢購買更多工具或材料。但至少，我可以讓自己的盔甲維持良好，讓它在下一次戰鬥來臨時，繼續替我擋下攻擊。只是擦著擦著，我的眼神總會不自覺地飄向那座小小的神殿。我不知道它還能維持多久，也不知道自己什麼時候才有能力修復它。但我知道，這座神殿不能一直這樣下去。",
    ],
    illustration: {
      src: "/manus-storage/our_phandalin_illustration_shrine_care_v5_f9070bed.png",
      alt: "哈爾丁在凡達林廣場清理鏈甲並注視著由氣運堆成的神殿",
      caption: "我能做的，先是讓自己的盔甲保持鋒利",
    },
  },
  {
    id: "fortress",
    numeral: "六",
    title: "佐祖拉之憩",
    paragraphs: [
      "同一個早晨，我們在旅館一樓時，從一名女矮人口中得知了一件重要的事。在凡達林的東北方，有一座屬於我們矮人的要塞。她告訴我們，那座要塞叫作：佐祖拉之憩。",
      "聽見這個名字後，我立刻想起了井底的通道。我們在井底北方挖開了崩塌的礦坑，而入口後的道路先往北，再轉向東方。佐祖拉之憩位於凡達林的東北方，從方向上來看，兩者很可能是在同一個方向。",
      "我們還不能確定井底的礦坑是否真的通往佐祖拉之憩，也不知道奧圖格爬進去之後，在礦坑深處發現了什麼。但我相信，這兩個地方之間很可能存在某種關聯。",
      "一個是凡達林井底重新開啟的礦坑。另一個，是凡達林東北方的矮人要塞——佐祖拉之憩。也許它們本來就是同一段歷史的一部分。也許摩拉丁正在把那些被遺忘的道路，重新放回我們面前。",
    ],
  },
  {
    id: "so-far",
    numeral: "七",
    title: "到目前為止",
    paragraphs: [
      "我從柏德之門來到凡達林，原本只是想找一座能夠向摩拉丁祈禱的神殿。我沒有找到那座神殿。",
      "反而先遇到了一座由氣運堆積而成、目前無法修復的小神殿；遇到了一群願意為凡達林清理威脅的人；遇到了一隻能聽懂矮人語、其實只是想吃東西的奧圖格；也發現了一條通往北方、再轉向東方的崩塌礦坑。現在，我又知道了佐祖拉之憩的存在。",
      "這些事情或許不是巧合。井底的礦坑、矮人的要塞、消失在通道深處的奧圖格，以及凡達林廣場上那座奇怪的神殿，似乎都還有更多事情等著我們查明。",
      "但至少目前，我知道自己為什麼要留下來。",
    ],
    vow: ["為了凡達林。", "為了我們的礦坑。", "也為了那些願意守護這座城鎮的人。"],
    pullQuote: "創造不是為了炫耀，而是為了守護。",
    closing: "這是我相信的事，也是我接下來要做的事。",
  },
  {
    id: "orchard-choice",
    numeral: "八",
    title: "果園裡的選擇",
    paragraphs: [
      "我們離開石丘旅館時，天色還早。凡達林的街道剛剛醒來，鎮外卻傳來不尋常的聲音。我們循著那個方向走去。",
      "我們先前往艾德馬斯先生的果園。有人說果園裡鬧鬼，採果時會聽見有人呼喊自己的名字。我不喜歡把未知的東西直接叫作鬼，因為一旦叫它鬼，人就容易忘記先問一句：你為什麼在這裡？",
      "那個聲音要我離開。我告訴它，這是我們的土地，我不會離開。最後我們發現，樹上的不是亡魂，而是兩名帶著紫色靈能的哥布林。瓦里斯擊倒其中一名，帕克壓制了另一名；我阻止大家殺掉他。",
      "他不是沒有做錯事，但他更像一個被派出來找食物的孩子，而不是決定要摧毀凡達林的戰士。我讓他留在果園工作：吃一顆蘋果，就採十顆放進推車。這不是懲罰，是讓他明白食物不是憑空出現的。只要願意工作、停止傷害別人，就有機會成為我們的一員。",
    ],
    illustration: {
      src: "/manus-storage/01_apple_orchard_goblin_choice_d8dda97e.png",
      alt: "哈爾丁在果園拿蘋果邀請受傷的哥布林加入共同體",
      caption: "凡達林可以讓人留下來",
    },
  },
  {
    id: "sulfur-spring",
    numeral: "九",
    title: "地底的路與山上的硫磺",
    paragraphs: [
      "我們從井底沿著通道往北，再沿地下河逆流而上。謝里施展里歐蒙小屋，讓我們能在黑暗和水聲之間休息；瓦里斯負責守夜，也施展神莓術讓大家有東西吃。",
      "離開地下河後，地面變成灰黑色的火山岩，空氣逐漸變熱，硫磺味也越來越重。對有些人來說，那是臭雞蛋；對我來說，那是家。我指著山嶺告訴大家：我們的家就在那裡。",
      "我們沿著天然通風口垂降，最後在山腹裡找到一座碧綠色的溫泉。水面升著蒸氣，魔法能量像溫和的呼吸一樣散出來。那不是普通的熱水，而是有人曾經在這裡留下的照顧。",
    ],
    illustration: {
      src: "/manus-storage/02_sulfur_spring_descent_8a780840.png",
      alt: "四名冒險者沿天然通風口垂降到古老矮人要塞的碧綠溫泉",
      caption: "沿地下河走向矮人的家",
    },
  },
  {
    id: "silent-dormitory",
    numeral: "十",
    title: "矮人的廁所與無聲的宿舍",
    paragraphs: [
      "溫泉旁的暗門噴出藍紫色煙霧，門後是一座古老的矮人廁所。謝里吸進硫磺，臉色很快變得難看；瓦里斯給了她解毒劑。我告訴她，那只是矮人的香味，習慣就好。她沒有因此舒服多少，但至少知道我不是在說謊。",
      "進入要塞後、前往宿舍之前，我替三名同伴施展援助術。多一點生命力，就多一點容錯；多一點容錯，就少一點人需要被抬回凡達林。",
      "宿舍裡睡滿了哥布林。謝里先施展沉默術，把整個房間變成沒有聲音的盒子。睡著的人沒有拿武器。我用手語阻止直接殺戮；帕克留在宿舍外看著，確保沒有人趁亂接近，瓦里斯拿出那把魔法釘頭槌——光明使者——用鈍擊讓哥布林昏厥。我要的是讓他們失去戰鬥能力，不是讓他們失去生命。",
    ],
    illustration: {
      src: "/manus-storage/03_silent_goblin_dormitory_v2_e96d3f8f.png",
      alt: "沉默術籠罩的哥布林宿舍，帕克在入口外警戒，隊伍以非致命方式制伏熟睡的哥布林",
      caption: "睡著的人沒有拿武器",
    },
  },
  {
    id: "forge-release",
    numeral: "十一",
    title: "我們的大家園與被褻瀆的鍛造廳",
    paragraphs: [
      "我們在哨站餐廳遇到另一群哥布林。瓦里斯先進去，謝里跟在後面，我隨後也走了進去；帕克留在外頭看著。謝里拿出肉乾，我拿出果園裡的蘋果。蘋果比肉乾更有說服力。",
      "我不想利用他們對盧克希德的不滿，也不想只把他們當成通往下一個房間的鑰匙。我想讓他們加入我們的大家園。只要願意停止傷害別人、願意勞動，就不必永遠被某個自稱被選者的人牽著走。",
      "他們告訴我們，下方有一群連哥布林都處理不了的怪物。我們在鍛造廳看見三具灰色的矮人屍骸，從空無一物的材料籃裡拿出不存在的礦石，一下又一下敲打鐵砧。我高舉摩拉丁的聖徽，讓神聖的力量送他們離開這場被迫重複的工作。",
      "這不是勝利宣言，而是告別。我對那些曾經是矮人的亡者說：很快就不痛了，同胞們。",
    ],
    illustration: {
      src: "/manus-storage/04_dwarven_forge_undead_release_36a029ee.png",
      alt: "哈爾丁在藍色熔岩上的矮人鍛造廳超度被晶體扭曲的矮人亡者",
      caption: "我們把被褻瀆的同胞送回摩拉丁身邊",
    },
  },
  {
    id: "empty-helm",
    numeral: "十二",
    title: "赫約爾達克．空盔",
    paragraphs: [
      "我們在盧克希德的房間裡找到黑色瑪瑙陶罐。裡面只傳出一句話：「嘿，矮人，幫我。」謝里解開了罐子的謎題，粉塵便在空中凝成一具矮人的身體。",
      "他叫赫約爾達克．空盔。他的身軀灰藍如岩石，表面有綠色裂紋；淡藍色晶體長成頭髮與鬍鬚，雙眼在陰影中發出綠光。他是佐祖拉之憩最後一位採礦隊長，曾被奪心魔關在罐子裡數百年。",
      "我們釋放了一名同胞。不是因為他能帶路，也不是因為他知道金庫在哪裡。首先，是因為他說了幫我。",
      "他帶我們找到符文牆後的金庫與矮人留下的遺物。我們帶著地圖、陶罐和戰利品回到溫泉旁休息。赫約爾達克不能靠近溫泉，謝里仍因硫磺煙霧不舒服，瓦里斯便用布沾溫泉水替她敷在額頭上。",
      "這座要塞還沒有死透。它仍然有水、有熱、有魔法，也還有一名矮人從陶罐裡回到我們身邊。我們還沒有找到盧克希德，也還沒有真正進入礦坑；但我們已經找到了路。路通往我們的家。",
    ],
    illustration: {
      src: "/manus-storage/05_empty_helm_freed_bedff6bc.png",
      alt: "赫約爾達克．空盔從黑色瑪瑙陶罐中重新成形，隊伍以同胞的態度迎接他",
      caption: "一名同胞從陶罐裡回到我們身邊",
    },
  },
];

export default function Chronicle() {
  const [activeId, setActiveId] = useState(sections[0].id);
  const [progress, setProgress] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);
  const [teamOpen, setTeamOpen] = useState(false);
  const [npcOpen, setNpcOpen] = useState(false);

  useEffect(() => {
    document.title = "《我們的凡達林》｜哈爾丁・鎮爐";
    const updateProgress = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(100, Math.max(0, (window.scrollY / height) * 100)) : 0);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-28% 0px -58% 0px", threshold: [0.01, 0.3, 0.6] },
    );
    sections.forEach(section => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!lightboxImage && !teamOpen && !npcOpen) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxImage(null);
        setTeamOpen(false);
        setNpcOpen(false);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxImage, teamOpen, npcOpen]);

  const goTo = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 88, behavior: "smooth" });
  };

  return (
    <main className="chronicle-shell">
      <div className="chronicle-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      <header className="chronicle-topbar">
        <div className="chronicle-back"><ScrollText size={15} /><span>冒險日誌</span></div>
        <p className="chronicle-topbar-title"><Hammer size={14} /> 哈爾丁・鎮爐的編年史</p>
        <div className="chronicle-topbar-actions">
          <span className="chronicle-state">持續書寫中</span>
          <button type="button" className="chronicle-team-trigger" onClick={() => { setNpcOpen(false); setTeamOpen(true); }}>
            <Users size={14} /> <span>隊伍成員</span>
          </button>
          <button type="button" className="chronicle-npc-trigger" onClick={() => { setTeamOpen(false); setNpcOpen(true); }}>
            <ContactRound size={14} /> <span>故事人物</span>
          </button>
          <a href="/bram" className="chronicle-bram-link">
            <Music2 size={14} /> <span>布拉姆日記</span>
          </a>
        </div>
      </header>

      <section className="chronicle-hero" aria-labelledby="chronicle-title">
        <div className="chronicle-hero-frame">
          <div className="chronicle-cover">
            <button
              type="button"
              className="chronicle-image-button chronicle-cover-button"
              onClick={() => setLightboxImage({ src: "/manus-storage/our_phandalin_selected_journal_cover_393aceef.png", alt: "《我們的凡達林》冒險日誌封面", caption: "《我們的凡達林》冒險日誌封面" })}
              aria-label="放大冒險日誌封面"
            >
              <img src="/manus-storage/our_phandalin_selected_journal_cover_393aceef.png" alt="《我們的凡達林》冒險日誌封面" />
              <span className="chronicle-image-hint" aria-hidden="true"><Maximize2 size={14} /> 點擊放大</span>
            </button>
          </div>
          <div className="chronicle-hero-copy">
            <p className="chronicle-kicker"><span /> 哈爾丁・鎮爐的冒險手稿 <span /></p>
            <h1 id="chronicle-title">我們的<br /><em>凡達林</em></h1>
            <div className="chronicle-rule" aria-hidden="true"><i /><Flame size={17} /><i /></div>
            <p className="chronicle-deck">一名矮人牧師從柏德之門抵達凡達林後，記下的第一頁見聞。</p>
            <div className="chronicle-meta">
              <span>開篇</span><b>／</b><span>摩拉丁的信徒</span><b>／</b><span>凡達林邊境</span>
            </div>
          </div>
        </div>
      </section>

      <nav className="chronicle-mobile-nav" aria-label="章節導覽">
        <label htmlFor="chapter-select">章節</label>
        <div>
          <select id="chapter-select" value={activeId} onChange={event => goTo(event.target.value)}>
            {sections.map(section => <option key={section.id} value={section.id}>第{section.numeral}章・{section.title}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      </nav>

      <div className="chronicle-layout">
        <aside className="chronicle-toc" aria-label="章節導覽">
          <div className="chronicle-toc-head"><ScrollText size={17} /><span>目錄</span></div>
          <ol>
            {sections.map(section => (
              <li key={section.id} className={activeId === section.id ? "is-active" : ""}>
                <a href={`#${section.id}`} onClick={event => { event.preventDefault(); goTo(section.id); }}>
                  <b>{section.numeral}</b><span>{section.title}</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="chronicle-toc-foot"><i /> 故事尚未寫完</div>
        </aside>

        <article className="chronicle-paper" aria-label="《我們的凡達林》故事正文">
          <div className="chronicle-paper-top">
            <span>卷一・凡達林開篇</span>
            <span aria-hidden="true">✦</span>
          </div>
          {sections.map(section => (
            <section className="chronicle-chapter" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
              <header className="chronicle-chapter-head">
                <span>第 {section.numeral} 章</span>
                <h2 id={`${section.id}-title`}>{section.title}</h2>
              </header>
              <div className="chronicle-prose">
                {section.paragraphs.map((paragraph, index) => (
                  <div key={index}>
                    <p>{paragraph}</p>
                    {section.pullQuote && section.pullQuoteAfter === index && <blockquote>{section.pullQuote}</blockquote>}
                  </div>
                ))}
              </div>
              {section.vow && <div className="chronicle-vow">{section.vow.map(line => <p key={line}>{line}</p>)}</div>}
              {section.pullQuote && section.pullQuoteAfter === undefined && <blockquote>{section.pullQuote}</blockquote>}
              {section.closing && <p className="chronicle-closing">{section.closing}</p>}
              {[...(section.illustrations ?? []), ...(section.illustration ? [section.illustration] : [])].map(illustration => (
                <figure className="chronicle-illustration" key={illustration.src}>
                  <button
                    type="button"
                    className="chronicle-image-button chronicle-illustration-button"
                    onClick={() => setLightboxImage(illustration)}
                    aria-label={`放大插圖：${illustration.caption}`}
                  >
                    <img src={illustration.src} alt={illustration.alt} loading="lazy" decoding="async" />
                    <span className="chronicle-image-hint" aria-hidden="true"><Maximize2 size={14} /> 點擊放大</span>
                  </button>
                  <figcaption>{illustration.caption}</figcaption>
                </figure>
              ))}
            </section>
          ))}
          <footer className="chronicle-continuation">
            <div><span>第十三章尚未落筆</span><i /></div>
            <p>《我們的凡達林》仍在持續書寫。</p>
          </footer>
        </article>
      </div>

      {teamOpen && (
        <div className="chronicle-team-overlay" role="dialog" aria-modal="true" aria-labelledby="team-panel-title" onMouseDown={() => setTeamOpen(false)}>
          <section className="chronicle-team-panel" onMouseDown={event => event.stopPropagation()}>
            <header className="chronicle-team-head">
              <div>
                <p>凡達林的同胞與夥伴</p>
                <h2 id="team-panel-title">我們的一員</h2>
              </div>
              <button type="button" className="chronicle-team-close" onClick={() => setTeamOpen(false)} aria-label="關閉隊伍成員面板">
                <X size={20} />
              </button>
            </header>
            <div className="chronicle-team-grid">
              {partyMembers.map(member => (
                <article className="chronicle-member-card" key={member.name}>
                  <img src={member.image} alt={member.alt} />
                  <div className="chronicle-member-copy">
                    <p className="chronicle-member-meta">{member.ancestry} ／ {member.className}</p>
                    <h3>{member.name}</h3>
                    <p>{member.detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {npcOpen && (
        <div className="chronicle-npc-overlay" role="dialog" aria-modal="true" aria-labelledby="npc-panel-title" onMouseDown={() => setNpcOpen(false)}>
          <section className="chronicle-npc-panel" onMouseDown={event => event.stopPropagation()}>
            <header className="chronicle-team-head">
              <div>
                <p>凡達林的故事人物・關係紀錄</p>
                <h2 id="npc-panel-title">我們遇見的人</h2>
              </div>
              <button type="button" className="chronicle-team-close" onClick={() => setNpcOpen(false)} aria-label="關閉故事人物面板">
                <X size={20} />
              </button>
            </header>
            <div className="chronicle-npc-list">
              {storyCharacters.map(character => (
                <article className="chronicle-npc-card" key={character.name}>
                  {character.image ? (
                    <button
                      type="button"
                      className="chronicle-npc-image-button"
                      onClick={() => setLightboxImage({ src: character.image!, alt: character.alt ?? character.name, caption: character.name })}
                      aria-label={`查看${character.name}大圖`}
                    >
                      <img className="chronicle-npc-image" src={character.image} alt={character.alt ?? character.name} />
                    </button>
                  ) : (
                    <div className="chronicle-npc-mark" aria-hidden="true"><ContactRound size={19} /></div>
                  )}
                  <div>
                    <p className="chronicle-member-meta">{character.role}</p>
                    <h3>{character.name}</h3>
                    <p>{character.detail}</p>
                    <p className="chronicle-npc-relationship"><span>關係紀錄</span>{character.relationship}</p>
                    <span className="chronicle-npc-tag">{character.tag}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {lightboxImage && (
        <div className="chronicle-lightbox" role="dialog" aria-modal="true" aria-label="放大檢視插圖" onMouseDown={() => setLightboxImage(null)}>
          <div className="chronicle-lightbox-panel" onMouseDown={event => event.stopPropagation()}>
            <button type="button" className="chronicle-lightbox-close" onClick={() => setLightboxImage(null)} aria-label="關閉放大檢視">
              <X size={22} />
            </button>
            <img src={lightboxImage.src} alt={lightboxImage.alt} />
            {lightboxImage.caption && <p>{lightboxImage.caption}</p>}
          </div>
        </div>
      )}

      <footer className="chronicle-footer">
        <span>哈爾丁・鎮爐</span><i /><span>《我們的凡達林》</span><i /><span>持續書寫中</span>
      </footer>
    </main>
  );
}
