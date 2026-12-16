extends SceneTree
func _initialize():
	var out=FileAccess.open("res://licenses/Godot-LICENSE.txt", FileAccess.WRITE)
	out.store_line(Engine.get_license_text())
	out.store_line("\nThird party components\n")
	for entry in Engine.get_copyright_info():
		out.store_line(entry.name)
		for part in entry.parts:
			for copyright in part.copyright:out.store_line(copyright)
			out.store_line(part.license+"\n")
	var licenses=Engine.get_license_info()
	for key in licenses:
		out.store_line("\n"+key+"\n")
		out.store_line(licenses[key])
	out.close()
	quit()
