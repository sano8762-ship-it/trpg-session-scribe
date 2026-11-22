import { useEffect, useState } from "react";
import { ChevronDown, ContactRound, Flame, Hammer, Maximize2, ScrollText, Users, X } from "lucide-react";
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
  {
    id: "sulfur-recovery",
    numeral: "十三",
    title: "溫泉之下的污穢",
    paragraphs: [
      "我們仍在佐祖拉之憩的溫泉旁。身上還帶著傷，精神也沒有完全恢復，我便走進那座碧綠色的溫泉裡。水氣與硫磺從上方的通風口升出去，像一座天然的煙囪。對精靈來說，那股氣味大概仍然難以忍受；對我來說，這反而像是回到了熟悉的地方。",
      "我在溫泉裡待了很久。水中的力量慢慢滲進身體，摩拉丁的祝福像一道不急著鍛成的火，在疲勞與傷口之間緩緩流過。那不是一瞬間的奇蹟，而是很安靜、很確實的修復。等我重新站起來時，身上的傷勢已經好了不少。",
      "赫約爾達克．空盔沒有下水。他如今的身體由沙與晶體重新聚成，站在溫泉外看著蒸氣升起，只能說自己也很懷念這裡。我想，他曾經是這座要塞的一員，卻只能站在自己熟悉的溫泉旁邊，不能再像從前一樣使用它。那樣的滋味，我不需要問也能明白幾分。",
      "我們打算前往另一層，查看通往下方的設備。那座升降設備的水晶已經損壞，赫約爾達克告訴我們，粉末只能暫時修補牆面，不能替代完整的魔法水晶。就算把法力灌進裂開的水晶裡，能量也只會從裂縫中不斷流失，最多只能短暫啟動。",
      "既然如此，就先看看下面還有什麼。",
      "我們沿著設備下行。有人抓著纜繩慢慢滑下去，也有人直接從特殊的梯架上落下。等我的雙腳再次踩到地面時，前方是一個蜿蜒道路交會的地方，空氣裡傳來熟悉而且令人不愉快的臭味。那裡是一座累積了很久的污物坑。",
      "而污物坑裡，有一隻像奧圖格的生物正在翻攪腐泥。",
      "我原本以為，這也許是另一位住在要塞裡的居民。上一次在凡達林井底，我們就是因為誤會與奧圖格交戰，最後才知道牠只是想吃東西。因此這一次，我沒有立刻舉起戰鎚。我張開雙臂，讓自己看起來不像準備攻擊。我想先靠近，先問清楚牠是誰、為什麼會在這裡，也許還能像上次一樣找到交談的方法。",
      "但牠沒有給我交談的機會。那隻生物身上覆著沉重的黑色甲殼，蒼白而半透明的皮膚下流動著綠色污水，腐爛的東西漂浮在牠的身體裡。牠不像我們在凡達林遇到的奧圖格。牠的身體已經被某種力量扭曲，連我都很難判斷牠的頭尾究竟在哪裡。牠朝我衝了過來。",
      "我被牠的觸手纏住，毒液與腐水立刻滲進盔甲的縫隙。瓦里斯先以獵人印記鎖定牠，準備在牠攻擊時還擊；謝里被那片污水逼得不敢靠近，只能在遠處施法；帕克則看見牠體內有一道微弱的金屬反光。那道光不是牠身上的器官。那裡面有東西。",
      "帕克踏進污水，將黑鷹刺進牠腹部較柔軟的地方，沿著甲殼與皮膚之間的縫隙劃開一道裂口。腐水從裂縫中湧出，而那道微光也變得更加清楚。我試著把手放到牠的觸手上，施展解除魔法，想先解除牠身上的異常力量。",
      "那一瞬間，我碰到了牠身上的魔網。我原本成功讓牠的觸手短暫恢復肉質，牠身上的變異也開始消退。然而，當力量延伸到牠的身體深處時，我發現有另一股能量正在抵抗。那不是魔網本身的力量，也不是這個世界正常的魔法流動。那是來自遠界的扭曲。",
      "我沒有辦法把牠救回原狀。這比牠的毒液更讓我惱怒。牠不是單純的野獸，也不是一個選擇成為怪物的敵人。牠的身體裡有某種外來的力量，正在把牠變成另一種東西。",
      "戰鬥仍然沒有停止。帕克被牠的嘴咬住，手臂被觸手纏在半空；瓦里斯也被抓住，弓箭在狹窄的坑道裡難以施展。謝里以妖火照亮牠的身體，粉紅色的光與惡心的綠色污水混在一起，讓整座污物坑看起來更加不祥。",
      "我被牠舉在半空，毒素沿著血液蔓延。我只能讓靈體守衛出現在身邊。摩拉丁的光在污水與黑暗之間亮起，無數帶著矮人面容的小小靈體圍繞著我，以鍛鎚般的力量擊打靠近的怪物。",
      "我們花了很久才讓牠倒下。帕克先切斷了纏住瓦里斯的部分，接著又來到我身邊，斬斷另一根觸手。最後，牠體內的腐水幾乎流盡，扁塌的甲殼啪地一聲倒在污泥裡。",
      "戰鬥結束後，我們三個幾乎都沾滿了污物。謝里不情不願地走過來，用魔法伎倆一次又一次清理我們身上的髒污。她拍了拍我的肩膀，提醒我：有時候，善心不該全部交給奇怪的生物。",
      "我沒有反駁。因為我知道她說得有道理。善心不是讓人把判斷力丟掉的藉口。但在那隻生物的身體裡看見遠界的痕跡之後，我也不能只把牠當成一堆該被清除的污物。",
      "帕克剖開牠的身體，從甲殼底下取出那道發光的東西。那是一把發光的矮人戰鎬。",
      "赫約爾達克看見它之後，說起了這座要塞的過去。矮人曾經從幽暗地域帶來幾隻奧圖格，讓牠們替前哨站處理廢物；牠們會被餵食吃剩的骨頭與釀酒留下的酒糟。後來，奪心魔攻破了這座要塞，異常的力量開始扭曲矮人的身體，也扭曲了周遭的現實。有些奧圖格活了下來，但牠們也被那股力量改變了。",
      "赫約爾達克自己也是如此。他曾經抵抗到最後，最後卻被奪心魔抓住，因為什麼都不知道而被封進黑色陶罐。那隻變異奧圖格，或許和他一樣，都是同一場災難留下來的痕跡。",
      "我施展偵測魔法，確認那把戰鎬本身散發著魔法光芒。但偵測魔法只能捕捉魔網留下的波紋，沒辦法直接看見那股來自遠界的扭曲。那力量不在魔網裡，卻清楚地留在牠的身體與我們眼前的遺物上。",
      "赫約爾達克說，那把戰鎬上的珠光石可以被按下，施放出類似日光術的強光。這是矮人為了對抗幽暗地域生物而鍛造的工具。在矮人帝國最強盛的時候，這種東西並不是某個英雄的獨有武器，而是許多矮人都會攜帶的裝備。",
      "聽見這些，我握緊了手。不是因為我們找到了一件稀有的戰利品，而是因為它證明了矮人的生活曾經延伸到這麼深、這麼遠。如今它卻躺在被遠界力量扭曲的怪物身體裡。鍛造出來的東西可以留下很久，但使用它的人、守護它的人，未必能活到看見它回到原本的位置。",
    ],
    illustration: {
      src: "/manus-storage/13_mutated_otyugh_waste_pit_906a8fb5.png",
      alt: "哈爾丁在污物坑中被變異奧圖格的觸手纏住，隊伍在綠色污水與靈體守衛之間戰鬥",
      caption: "溫泉之下，遠界扭曲的污物坑",
    },
  },
  {
    id: "defiled-shrine",
    numeral: "十四",
    title: "被玷污的神龕與水晶礦脈",
    paragraphs: [
      "我們依照赫約爾達克的指引，準備前往北方的礦洞，尋找能重新啟動升降設備的完整水晶。途中，我們看見一座被破壞的矮人英雄雕像。雕像穿著禮服與盔甲，頭顱被砍下，散落在已經碎裂的底座旁。底座上原本刻著某種符號，如今卻被深色而低弱的液體污染。那液體不像從哪個容器裡流出來，更像是從虛空中一滴一滴落下，持續玷污著這座神龕。",
      "我施展偵測魔法。神龕上充滿了魔法的靈光，卻不是我熟悉的魔網編織。那股力量混沌、扭曲，而且幾乎像是活著。我的理智告訴我不要靠近，好奇心卻不斷催促我確認它究竟做了什麼。",
      "我沒有認出這座神龕原本供奉的是誰。這讓我更加不舒服。一座被破壞的神龕，卻連它原本的名字都被時間與污染抹掉了。我試著清除那些污漬，魔法伎倆卻無法在上面留下任何效果。我的信仰保護我，使那股遠界力量無法侵入心智；瓦里斯在看見污漬時卻突然抱住頭，短暫看見異形觸鬚朝著他的眼睛攀爬。",
      "幸好，謝里的歌聲讓他抓住了自己的意識。遠界的力量最後退了回去。",
      "我用偵測魔法追查神龕的暗處，在一個隱蔽的暗格裡找到一枚戒指。它看起來像某種供品，中央的形狀有些像大腦或某種不自然的寶石。我無法辨認它的材質，也不知道它原本屬於哪一個信仰。",
      "我們沒有在當下替它下結論。這一次，我們把未知的東西先收好，而不是看見一件遺物就立刻宣布它的用途。戒指後來交由謝里研究；等我們休息過後醒來，仍然沒有確認它的功能。赫約爾達克也沒有認出它。他說那不是矮人製造的東西。",
      "那座被玷污的神龕也無法立即清理。我本來想留下來處理，但眼下還有一名神選者與整座要塞的危機等著我們。神龕不能被忘記，只是現在還不到我們能修復它的時候。",
      "我們繼續向下。北方礦洞裡是一座充滿水晶的巨大洞穴。綠色與紫色的礦脈沿著岩壁向下延伸，整座洞穴像一根從山體裡鑿出的圓柱。礦車鐵軌沿著洞壁盤旋而下，通往更深的地方。赫約爾達克告訴我們，當年矮人就是在這些晶體中分辨能量水晶，取得可以驅動設備的材料。",
      "我們才剛進入洞穴，水晶便開始活動。原本鑲在天花板與岩壁上的礦脈突然伸展，咬向我們。那些怪物偽裝成晶體，直到發起突襲時，我們才看清牠們是變異的格里克。",
      "第一隻咬住了我。牠的喙刺入身體，四根觸手則試圖纏住我的手臂。我用戰鎚擋開下一次撲咬，但牠們的數量與位置讓我們很難站穩。帕克被另一隻格里克抓住雙手，高高舉起；瓦里斯的肩膀也被咬住，短時間內無法自由移動。",
      "謝里施展蛛網術，想把兩隻格里克固定在洞頂。那道蛛網有一部分成功纏住了牠們，卻也讓戰場更加混亂。帕克抓住其中一隻的喉部，用雙手把它壓住；那不是優雅的戰鬥方式，但對這種怪物，優雅本來就不是必要條件。",
      "我再次召來靈體守衛。小小的摩拉丁身影在水晶洞穴中飛舞，帶著鍛鎚敲打那些從天花板垂下來的怪物。牠們的水晶外殼不斷崩裂，但也不斷反咬。光明使者在狹窄的洞穴裡一度彈偏，差點打中同伴；我們開始更加小心地計算每一次揮擊的位置。",
      "然而，混亂還是找上了我們。帕克在試圖斬開格里克時，攻擊偏離了目標，砍中了瓦里斯。光明使者也曾在水晶外殼上彈回，擊中帕克。這座洞穴讓每個人的戰鬥都變得不順手：中毒的身體、受傷的手臂、蛛網的束縛，以及無法分辨的上下方向，全都在拖慢我們。",
      "瓦里斯的彎刀最後斷在格里克的水晶外殼裡。他只剩下刀柄與一截卡在怪物身上的刀刃。於是我們換了一種方式。瓦里斯用光明使者敲擊卡住的刀片，把那柄斷刀當成楔子，硬生生把它鍛進格里克的身體裡。這不是正確的鍛造流程，但它有效。",
      "最後一擊落下時，水晶怪物在地面上碎裂。另一隻格里克的觸手被帕克打成漂亮的蝴蝶結，雖然我不確定那算不算一種戰術。至少牠們不再能咬人了。",
      "我們終於把三隻變異格里克全部擊倒。我不會說這是一場漂亮的勝利。這場戰鬥更像是在一個狹窄的鐵匠房裡，讓三塊會咬人的礦石同時砸向我們。可我們還站著，而它們已經不會再攻擊任何人。這就足夠了。",
    ],
    illustration: {
      src: "/manus-storage/14_defiled_dwarf_shrine_5e974262.png",
      alt: "哈爾丁調查被遠界黑色液體玷污的矮人神龕，瓦里斯受異象影響，謝里以歌聲支撐他",
      caption: "被玷污的矮人神龕",
    },
  },
  {
    id: "crystal-mining",
    numeral: "十五",
    title: "把礦脈敲下來",
    paragraphs: [
      "戰鬥結束後，我們回到水晶洞穴，開始尋找能啟動升降設備的魔法水晶。帕克把那把從變異奧圖格體內取出的發光戰鎬交給我。赫約爾達克提醒我們，這些水晶的能量很危險。我仍然接過了戰鎬。",
      "既然我們需要水晶，那就把它敲下來。",
      "我選中一處已經出現裂縫的礦脈，雙手握住戰鎬，朝著水晶揮下。第一下，水晶的能量把我震退；第二下，依然如此。每一次敲擊都伴隨著力場爆裂，將我向後推開。謝里在旁邊替我加油，帕克和瓦里斯看著我一次又一次被炸開，赫約爾達克則默默往後退了幾步。",
      "我沒有停下。矮人看見礦脈，不會因為它會反擊就把工具放下。",
      "我再次舉起戰鎬，瞄準裂縫。魔法能量在水晶裡爆開，把我轟退，卻也讓裂縫繼續擴大。我重新站穩，再一次敲下去。最後，水晶碎裂成數塊足夠大的魔法晶體。",
      "赫約爾達克檢查後說，這九塊水晶足以讓升降設備運作大約九十分鐘。每一塊水晶大概能支撐十分鐘的運轉；如果補滿魔法能量，甚至可以作為值錢的材料出售。我比較在意的是它們能不能讓我們回到上層，也能不能讓更多人安全通過這座要塞。",
      "我們把新的水晶裝上升降設備，並替換掉原本裂開的那一塊。之前填補過的符文開始重新發亮，設備在一段時間後慢慢啟動。升降平台回到應有的位置，終於能夠把我們送回上層。",
      "就在我們準備休息時，外面的哥布林看見設備恢復運轉，立刻興奮地衝了下去。他們被困在這座前哨站太久了，對任何新的道路都充滿好奇。我提醒他們下面還有怪物，但他們已經等不及要去看看。",
      "我不知道該把那叫作勇敢，還是叫作不聽勸。也許被關在一座要塞裡太久，兩者本來就很難分清。",
    ],
    illustration: {
      src: "/manus-storage/15_crystal_mining_fixed_pickaxe_v2_d1b46b1a.png",
      alt: "哈爾丁在綠紫水晶礦脈洞穴中揮動發光戰鎬，隊友與赫約爾達克在礦車軌道旁觀看",
      caption: "把礦脈敲下來",
    },
  },
  {
    id: "rest-before-next",
    numeral: "十六",
    title: "溫泉、整夜休息與還沒有結束的路",
    paragraphs: [
      "我們回到溫泉旁休息。戰鬥後，有人把一段格里克的身體帶到廚房，嘗試把它料理成食物。那東西去掉水晶外殼後，身體像橡膠一樣堅韌，連菜刀都很難切開。即使烤熟了，味道也不像真正的食物。連廚房裡的動物都不願靠近它。",
      "我沒有參與那場料理實驗。能吃的東西很多，沒有必要把每一種怪物都鍛造成晚餐。",
      "謝里也研究了我們之前取得的黑紅色藥水。她小口試飲後，感覺那東西似乎能幫助抵抗精神上的傷害。具體的藥效還需要再確認，但我們已經知道，這座要塞裡留下的東西，沒有一樣應該在沒有準備的情況下隨便喝下去。",
      "我們決定在這裡休息一整晚。溫泉的力量讓身體恢復了大半，傷勢也逐漸穩定。我沒有去睡哥布林的床，而是拿出自己的睡袋，在角落找了一個能靠著牆的位置。門關起來之後，外面仍然傳來哥布林的吵鬧聲，但至少那不是戰鬥的聲音。",
      "門前一度有人提到要放鐵蒺藜，以防哥布林或其他東西突然襲擊。我沒有留意是誰提出的；後來想到哥布林也要回來睡覺，這個安排便被收了起來。我靠在一旁守著夜。",
      "赫約爾達克則躺在他的房間外。他已經不需要真正的睡眠，只是以一個仍然活著的矮人的姿態，安靜地躺在那裡。那不是休息，更像是在模仿自己曾經擁有過的生活。",
      "休息過後，我們醒來時，仍然不能確定外面的時間。哥布林又陸續回到宿舍，升降設備也消耗了一部分水晶能量。我的身體並沒有完全恢復，遠界帶來的毒素仍然留在體內。",
      "我用恢復的力量讓那股異常能量鬆開一些，至少不再像先前那樣緊緊咬著身體。但它還沒有消失。這座要塞也還沒有恢復。",
      "我們找到了能重新啟動設備的水晶，知道了奧圖格與奪心魔之間的關聯，也看見了被玷污的神龕與不知名的戒指。北方的礦洞仍然向更深處延伸，升降設備也只暫時恢復運轉。那名神選者還在某個地方。盧克希德留下的痕跡還在這座要塞裡。",
      "而那些來自遠界的扭曲，並沒有隨著變異奧圖格或格里克的倒下而結束。我們只是把通往下一層的路重新打開。這已經足夠讓我繼續向前。",
    ],
    illustration: {
      src: "/manus-storage/16_repaired_lift_04dcbb48.png",
      alt: "四名冒險者與赫約爾達克站在重新啟動的矮人升降平台上，水晶符文在周圍重新發亮",
      caption: "升降設備重新啟動",
    },
    vow: ["為了凡達林。", "為了我們的礦坑。", "也為了這座仍然有水、有火、有同胞等待回來的大家園。"],
    pullQuote: "今天，我們先喊：我們的礦坑。",
    closing: "但路還沒有走完。",
  },
  {
    id: "mine-rails",
    numeral: "十七",
    title: "老礦軌與矮人遺骸",
    paragraphs: [
      "哥布林比先前少了許多。當初升降設備運轉時，他們趁我們休息全衝下去了；現在是困在更深處，還是已經找到別的路，誰也不知道。我們重新裝上魔法水晶，繼續往礦坑深處去。我要找回我們的礦坑，也要弄清楚這裡究竟發生了什麼。",
      "一條老舊鐵軌蜿蜒穿過洞穴，旁邊停著幾輛積滿灰塵的礦車，車身上的紅色水晶已經黯淡無光。木箱旁靠著三具矮人遺骸，頭骨破裂凹陷。我一開始以為他們是受了摩拉丁的懲罰；謝里仔細看過後，指出他們的大腦像是被某種力量直接取走。她說得有理。那不是神明的裁決，而是有人對同胞下了毒手。",
      "其中一具遺骸上還留著一件刻有魔法紋路的矮人護具。赫約爾達克認出那是古老工藝，說它能讓矮人的雙腿跑得更輕快。至於它該怎麼穿戴，我們當時也沒能弄清楚；但這東西出自同胞之手，總有它的用處。",
    ],
  },
  {
    id: "burning-drill",
    numeral: "十八",
    title: "燃燒的鑽頭",
    paragraphs: [
      "我們把一塊水晶裝進礦車，沿著鐵軌前進。狹窄的坑道逼得我們縮起身子，車輪一路嘎吱作響。轉過彎時，一台巨大的鑽車突然迎面衝來，圓錐形的鑽頭裡燃著熊熊烈火，引擎轟鳴，火焰從車身四周竄出。那不像我熟悉的任何一種矮人工具，更像是一件失控的殺人機械。",
      "我試著以魔法壓下它的力量，卻發現它的能量不是來自魔網，而是九幽地獄。瓦里斯揮起光明使者砸向它的輪子，謝里以法術標出它的位置，帕克則冒險靠近，尋找輪軸和機械接縫。我也把摩拉丁的力量送進它的排氣處。鑽車一次又一次撞來，火勢與轟鳴終於漸漸弱下；帕克把長劍刺進它的機械接縫後，它失去動力，停在坑道裡。",
      "鑽車撞散了附近的箱子和物資。我們整理出約三十磅未精煉鐵礦、四顆大型藍色寶石、一顆拳頭大小的紫水晶，還有一顆帶著魔法力量的璀璨寶石。那些鐵礦若能帶回去冶煉，足以煉成幾塊鐵錠。我把能辨認的價值記在心裡，其餘的等回到凡達林再找懂行的人確認。",
      "再往前，我們看見六名矮人亡者沿著岩壁重複採礦的動作，其中幾名的模樣與先前找到的遺骸相似。赫約爾達克走上前與他們交涉。他們停下動作，抬頭看著他，點了點頭，又繼續工作。那一刻他們沒有攻擊我們。我不願只因他們已經死去，就把他們都當成必須消滅的敵人。",
      "赫約爾達克與他們交談了一會兒，回來告訴我們，盧克希德常沿著白色石道進入前方的矮人聖所。那裡從前是矮人神祇所在之處，裡頭如今變成什麼樣，他也不清楚。我們在採礦的亡者附近稍作歇息，然後沿著那條路繼續前進。",
    ],
  },
  {
    id: "obsidian-sanctuary",
    numeral: "十九",
    title: "熔岩之上的聖所",
    paragraphs: [
      "聖所建在熔岩之上。熱浪撲面而來，空氣裡有濃重的硫磺氣味；黑曜石牆面映著熔岩瀑布的藍光。入口是一道刻著矮人符文的門，符文間透出幽綠色的光。瓦里斯仔細檢查門鎖，找到其中脆弱的魔法結構，以技巧切斷了它的力量。綠光亮到最盛時，石門隨之滑開，中央的平台也載著我們往下沉去。",
      "平台停下後，一座巨大的女性矮人雕像出現在眼前。她半邊臉已經破碎，手臂布滿裂痕，臉上仍留著一抹慈祥的笑。她究竟是誰，我認不出來；不能因為她身在矮人聖所，就擅自替她安上名字或神格。熔岩的光仍照著她，也照著這座被黑暗力量占據的地方。",
    ],
  },
  {
    id: "crystal-forerunner",
    numeral: "二十",
    title: "被水晶牽引的先驅",
    paragraphs: [
      "盧克希德浮在空中，頭骨上插著一枚發出綠光的水晶。他自稱神聖的先驅，說自己尋找碎片是為了帶給哥布林和所有族群更美好的未來，讓每個人都能擁有同樣的力量。可他的眼睛不時向上翻動，說話時彷彿還有另一個意志正和他交談。我告訴他，他正在被操控。他回答，即使神祇要控制他來實現自己的意志，他也樂意。我聽得出他相信自己說的話，但那不代表他仍能分辨這股力量要把他帶到哪裡去。",
      "綠光從他身上湧出，灌進雕像破碎的面容。雕像外殼剝落，露出裡面的構裝身軀，隨即向我們揮拳。瓦里斯很快就被打傷；我也挨了盧克希德的靈能重擊，一陣恍惚。謝里以法術遮蔽他的視線，迫使那枚水晶顯露出保護他的力量。帕克守在構裝體旁牽制它，瓦里斯和謝里則尋找攻擊盧克希德的機會。",
      "我重新站穩後，舉起戰鎚，朝他頭上的水晶揮去。那一下沒有把它打碎，卻讓他身上的力量震盪起來。盧克希德仍不肯停手，帕克也沒有退開。她撲上去抓住他，接連用頭槌撞向他的臉和頭部。水晶的防護把她震開一次，能量卻因此變得黯淡。她再次撞上去，終於把水晶撞落在地，碎片散開，綠光也隨之消失。",
      "盧克希德失去了靈能力量，女性雕像裡的構裝身軀也停止活動。",
    ],
  },
  {
    id: "voices-and-prisoners",
    numeral: "二十一",
    title: "哭聲、碎片與囚徒",
    paragraphs: [
      "水晶碎裂後，聖所裡響起成千上萬道哭喊聲。三個較為宏大的聲音從哭聲中浮現，對盧克希德說他已經成功，四塊碎片很快就會送到那裡，還有三塊需要尋找。它們命令他去收集碎片，並說凡達林終將屬於它們。我聽得出，那些聲音的語氣和傳承都不屬於任何我熟悉的宗教；它們只是強大的存在，偽裝成神明來達成邪惡目的。凡達林不是任何人的戰利品。我不會接受它們的宣告。",
      "戰鬥結束後，我們發現聖所深處還鎖著三名俘虜：一名農民、一名曾在石丘旅館工作的女工，以及一名侏儒藥劑師。三人都十分虛弱，只有藥劑師勉強清醒。他告訴我們，他們被迫參與黑色石柱的組裝；其他囚犯有些已經餓死，有些則被帶去了別處。我把口糧和水交給他，讓他先恢復力氣。",
      "我們在房間裡找到一張潦草的地圖，上面圈出三處尚待尋找碎片的地點。聲音提到的地名有塔倫德雷斯地穴和腳型架渡口，地圖上還有另一個地點；名稱我先照當時聽到的記下，等回到凡達林再仔細核對。盧克希德身上則找到一把材質眼熟的鑰匙，像是與他先前的住處有關。眼下最重要的不是追進更深的黑暗，而是把活著的人帶出去。",
    ],
  },
  {
    id: "return-to-phandalin",
    numeral: "二十二",
    title: "帶著倖存者回家",
    paragraphs: [
      "我們利用還能運轉的輸送設備離開聖所。平台一路穿過礦坑，最後把我們帶回上層。離開時，我看見赫約爾達克靠在他的同胞身旁；我們則帶著三名倖存者與找到的物資往凡達林去。途中我們談起那些仍留在礦坑裡的哥布林。我提出，若他們願意停止傷害別人，也許可以讓他們以工換取食物，成為這座礦坑和凡達林的一分子。要怎麼做才安全、能不能長久，還得再商量；但我不想只因他們是哥布林，就把所有人都判作敵人。",
      "我們花了一整天回到石丘旅館。那名農民是鎮長的遠房親戚，女工也曾在旅館工作；侏儒藥劑師則是剛到附近、途中遭到綁架的旅人。托布倫和艾爾莎帶走農民與女工照料，藥劑師也有地方休養。這趟下礦坑的路留下不少問題：那些哭喊聲從何而來、黑石碎片究竟要拼出什麼、女性雕像代表誰，以及那群哥布林是否真能與我們一起生活。",
      "但至少，三個被囚禁的人回到了凡達林；盧克希德也不能再替那股力量行事。只要有人願意停止傷害、願意出力建設，我們的家園就該留有他的位置。礦坑還沒有完全奪回，這條路也還沒走完。",
    ],
  },
  {
    id: "session-2026-11-22-1",
    numeral: "二十三",
    title: "回到凡達林",
    paragraphs: [
      "從佐祖拉之憩回到凡達林時，我們帶著不少消息，也帶著更多疑問。那個腦袋嵌著金色晶石的浮空者倒下後，晶石裡傳出的精神訊息讓我們知道，靈能哥布林背後恐怕還有別的力量。黑色石片也不只是普通的石頭，另外幾處遺址似乎都與它有關。",
      "先前救出的侏儒藥劑師也回到了鎮上。記憶仍舊模糊，調製藥品的手藝卻還在。能把人平安帶回來，總比只帶回一段故事好。",
      "我們向鎮長報告要塞裡的情況。我告訴他，幕後的操縱者或許已經被我們擊倒，但這不代表每一個哥布林都該被當成敵人。有些哥布林只是為了吃東西才鬧事；若能給他們食物，或讓他們幫忙採收蘋果，說不定就能和鎮民和平相處。",
      "鎮長聽了仍然很不放心。我不怪他，他得保護鎮上的人。但我也不願意只因為一個族群裡有人作惡，就把所有同族都判成敵人。凡達林若要成為我們的家園，「我們」就不該只包括矮人，也該包括願意在這裡出力、和大家一起守住生活的人。",
      "鎮長交付了先前答應的報酬。金幣能買工具和補給，卻不能替一座城鎮守夜。我收下自己的那一份，心裡掛念的仍是那些石片，以及它們會不會再把危險帶回凡達林。",
    ],
  },
  {
    id: "session-2026-11-22-2",
    numeral: "二十四",
    title: "格溫與古老的矮人遺址",
    paragraphs: [
      "在石丘旅館，格溫攤開地圖和筆記，試著辨認上頭的古老地名。她指出，其中一處與杜馬索因的神殿和地下墓穴有關。杜馬索因掌管秘密、採礦與寶石。聽見祂的名字，我便知道那些地方不該只被當作地圖上的幾個記號。",
      "格溫說，那些遺址曾有祭司與矮人生活，後來遭逢災禍而荒廢；另一處曾是地下通道的貿易節點，如今只剩怪物與幽靈出沒。她建議我們先從自己較熟悉的神殿遺址查起。那些地方或許仍藏著矮人的文物，也可能藏著黑色石片背後的線索。",
      "她還提起鎮上有幾件古怪的事，北邊果園的艾德馬斯似乎遇上麻煩，托布倫也正為皮普擔心。可她的話還沒說完，我們便聽說皮普失蹤了。孩子得先找回來，其他事情只能稍後再談。",
    ],
  },
  {
    id: "session-2026-11-22-3",
    numeral: "二十五",
    title: "沿著足跡尋找皮普",
    paragraphs: [
      "托布倫告訴我們，皮普從前一晚起就沒有回家。他原本是去找朋友卡普，卡普已經回來了，皮普卻一直沒有消息。我們先到卡普家附近打聽，再從農田旁找到通往林地邊緣的痕跡。",
      "瓦里斯走在前頭帶路。我們沿著皮普的腳印追去，路上還發現一些陌生的小凹痕，淺淺地落在土裡，和哥布林留下的足跡完全不同。我不認得那是什麼生物，只能看出牠們一路往山丘深處去。",
      "走了將近兩英里，我們在一塊大石後找到皮普。他又冷又餓，卻還惦記著自己跟蹤到的怪物。他說那些東西掉進前方的洞裡，自己不知道怎麼下去，只好留在上頭守著。他甚至在外頭過了一夜，怕那些怪物逃走後就沒人知道牠們去了哪裡。",
      "我遞給他水，讓他把太硬的口糧泡軟些，也謝謝他替大家守住線索。接著我請他留在安全的地方等我們。孩子有膽量，也想替鎮子出力，但這不是能獨自追進洞穴的理由。",
    ],
  },
  {
    id: "session-2026-11-22-4",
    numeral: "二十六",
    title: "山丘下的矮人舊居",
    paragraphs: [
      "洞口下方有一段落差。我從洞口直接跳了下去，落地的聲響驚動了桌子底下的怪物。那裡像是一處被山石吞沒的矮人居所。石牆、工具和屋內的工藝，都讓我看得出這地方曾經住著矮人，只是年代久遠，早已殘破。",
      "那些怪物長得像三角形的凝膠，身上帶著小觸手，還有許多突起，乍看像一隻隻眼睛。我從沒見過這種生物，也不敢只憑外形就斷定牠們是什麼。牠們靠近時，有股力量直逼心智。我架起盾牌擋下攻擊，盾上的聖徽微微一亮，那股力量便從盾面滑開。那一瞬間，我想起摩拉丁教導我的事：守住同伴，別讓黑暗越過你站的位置。",
      "謝里用粉色的光照出藏在桌下的怪物，瓦里斯和帕克也先後下到洞裡。我們各自守住位置，設法把那些黏滑的東西從同伴身上弄開。牠們的觸手又黏又有力，碰到皮甲和衣物時還會帶來傷害；刀劍砍過去，手上只留下令人不快的凝膠觸感。",
      "謝里喚出一隻看不見的守望犬，讓牠撲向怪物。混戰中，我以盾牌和戰鎚壓制靠近的怪物，其他人也抓住空檔攻擊。那些東西被打散後還會蠕動，我們只能確認牠們不再活動，才敢停手。",
      "等洞裡安靜下來，我沒有把這地方當成普通的怪物巢穴。這是矮人留下的居所。只要還有一塊刻過先祖符文的石頭，就值得我們仔細查看。",
    ],
  },
  {
    id: "session-2026-11-22-5",
    numeral: "二十七",
    title: "杜馬索因的神龕與亡者遺言",
    paragraphs: [
      "居所南側有一座杜馬索因的神龕。神龕旁躺著一具矮人遺骸，身上穿著殘破的半身鎧，盔甲上仍看得見杜馬索因的聖徽。祂的懷裡抱著一本紅色封面的冊子。我認出那是杜馬索因的神龕，也看出這位亡者曾是祂的聖騎士。",
      "冊子是那名矮人留下的日記，署名看起來像「馬爾桑格林」。桌上還留著一段遺言，大意是：若有矮人兄弟找到他的遺骸，便可取用留下的物品。他曾收到神諭，卻沒能完成神明交付的使命。",
      "箱子裡放著六瓶聖水，我們把它們收妥。那套半身鎧還留在原處，對我而言也不比身上的盔甲合用。日記裡的細節仍要回去仔細讀，我們現在還不知道那項使命究竟是什麼。",
      "我不會把他的遺願當成已經完成。摩拉丁教我，打造與守護都不能只看眼前；留在石頭和文字裡的承諾，也值得有人接手。",
    ],
  },
  {
    id: "session-2026-11-22-6",
    numeral: "二十八",
    title: "把皮普送回家",
    paragraphs: [
      "我們爬回地面時，皮普還在等。回到凡達林已接近正午。我們先經過卡普家附近，提醒卡普的母親，最近鎮外並不安全，最好別讓孩子再獨自跑進林子。她答應會看著卡普。",
      "皮普一路跟著我們回到石丘旅館。托布倫已經知道兒子回來了，神情也不像先前那樣慌亂。他感謝我們，說往後在旅館的住宿和餐食可以免去，酒水除外。",
      "我替皮普向父親說了幾句話。他想幫忙，這份心意不壞；但他一個人追著陌生怪物跑進山裡，確實把自己置於險境。我希望托布倫讓他記住這次教訓，也聽見他為什麼出門，而不是只把他的好意當成胡鬧。",
    ],
  },
  {
    id: "session-2026-11-22-7",
    numeral: "二十九",
    title: "帶著怪物殘骸去找格溫",
    paragraphs: [
      "回到旅館後，我們把一份怪物殘骸裝好，交給格溫查看。她當時正吃午飯，仍答應研究。她也終於想起哈利亞在礦工交易所找我們。這件事還沒處理，我先記在心上。",
      "用過午餐後，我們去商會補充物資。瓦里斯換了一把彎刀。店家還說，能替我們向一位紅袍法師打聽魔法物品。我們談了幾樣可能需要的東西，卻還沒拿到任何新物品；在買賣真正定下來之前，我不會把它們寫成已經到手的裝備。",
    ],
  },
  {
    id: "session-2026-11-22-8",
    numeral: "三十",
    title: "果園裡的異變",
    paragraphs: [
      "我們接著去找艾德馬斯。他說果園裡一頭牛曾被哥布林身上的綠光影響，身上長出不該有的東西。我們在果園裡找到那頭牛時，牠正用身子蹭著樹幹。就在我們靠近時，牠身上忽然亮起熟悉的靈能光芒，接著開始變形、嘔吐。",
      "四灘灰色黏液落在地上，扭動著立了起來，變成幾隻軟泥狀的怪物。牠們能把身體分散又聚攏，刀砍下去不一定能讓牠們停下來；靠得太近，還會被那股心靈力量反噬。我看見帕克被觸手擊中，也看見同伴們設法把黏在身上的怪物弄開。",
      "我高舉戰鎚，讓守護靈影環繞身側。那些矮人模樣的靈體在我周圍浮動，像一圈不肯退讓的守衛。軟泥試著逼近，便被神聖的力量攔住。謝里的守望犬也撲向牠們。我們趁著牠們被牽制，將牠們逐一擊散。失去活性的軟泥很快化成灰色泥漿。",
      "牛倒在地上昏迷，身上的觸手逐漸消退。至少牠還活著。我們把事情告訴艾德馬斯：這次異變看來和哥布林身上的心靈力量相近，但我們還不能確定是誰造成的。我提到奪心魔可能牽涉其中。他聽見這個名字後神色大變，說有事情要處理，便回到屋裡。我不知道他是要找人幫忙，還是另有打算，不能替他妄下定論。",
      "若連牛都會遭到這樣的侵蝕，凡達林裡的人也不能掉以輕心。鎮上的異變已經不只是哥布林偷食物那麼簡單。我們決定去找哈利亞，看看她那裡是否也出了事。本次的路便停在這裡，礦工交易所還有話等著我們去問。",
    ],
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
            <div><span>第三十一章尚未落筆</span><i /></div>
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
