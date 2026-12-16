extends SceneTree

# Run in an empty scratch project with the absolute materials directory after --.
func _initialize() -> void:
    var root := OS.get_cmdline_user_args()[0].replace("\\", "/")
    var paths := {}
    var words := {}
    for item in read_table(root, "words"):
        if words.has(item.id) or item.word.length() != item.syllables.size():
            fail("word " + item.id)
            return
        words[item.id] = item
        for path in item.images:
            paths[path] = true
    var seen := {}
    var count_basic := 0
    for card in read_table(root, "characters"):
        var item: Dictionary = words[card.word_id]
        if seen.has(card.hanzi) or card.word[int(card.target_index)] != card.hanzi or card.image != item.image or card.word_pinyin != item.pinyin:
            fail(card.id)
            return
        seen[card.hanzi] = true
        if card.rank <= 400 and not card.word in card.sentence:
            fail("example " + card.id)
            return
        if card.basic:
            count_basic += 1
        for link in card.word_ids:
            if not words.has(link) or not card.hanzi in words[link].word:
                fail(card.id + " -> " + link)
                return
    var trucks := read_table(root, "vehicles")
    for truck in trucks:
        if not paths.has(truck.image):
            fail(truck.id)
            return
    for path in paths:
        var img := Image.load_from_file(root.path_join(path))
        if img == null or img.is_empty() or img.get_width() < 200:
            fail(path)
            return
        if path.begins_with("vehicles/") and (img.get_size() != Vector2i(560,560) or img.detect_alpha() == Image.ALPHA_NONE):
            fail(path)
            return
    if count_basic != 300 or seen.size() != 1100 or trucks.size() != 18 or paths.size() != 1098:
        fail("counts")
        return
    print("PASS Godot | %d characters | %d basic | %d vocabulary entries | %d construction vehicles | %d PNG textures decoded" % [seen.size(), count_basic, words.size(), trucks.size(), paths.size()])
    quit(0)

func read_table(root: String, name: String) -> Array:
    return JSON.parse_string(FileAccess.get_file_as_string(root.path_join(name + ".json")))

func fail(value: String) -> void:
    push_error("FAIL " + value)
    quit(1)
