package app

uses java.lang.Character
uses java.lang.Integer
uses java.util.HashMap
uses java.util.Map

class StreamPractice {

  static function isAnagram(s1 : String, s2 : String) : boolean {
    if (s1 == null or s2 == null or s1.length() != s2.length()) {
      return false
    }

    return charFrequency(s1) == charFrequency(s2)
  }

  private static function charFrequency(str : String) : Map<Character, Integer> {
    var freq = new HashMap<Character, Integer>()
    for (c in str.toCharArray()) {
      freq.put(c, (freq.get(c) ?: 0) + 1)
    }
    return freq
  }

  static function main(args : String[]) {
    print(isAnagram("listen", "silent")) // true
    print(isAnagram("hello", "world"))   // false
  }
}
