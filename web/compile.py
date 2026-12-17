"""Translate the small GDScript subset used by Star Paws at build time.

The game uses immediate-mode drawing. Its scenes, physics and menus do not
require a scene tree on the web. Compile their existing methods; explicitly
leave the OS, drawing primitives, input polling, audio and storage to JS.
There is no evaluation of source text in the browser.
"""
import ast
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1] / 'game' / 'code'
GAMES = 'mine pairs flight arena race jump factory'.split()
SKIP = {
    'canvas': 'setup_canvas read_data play_music sound silence speak audio_tick image_for art wallpaper text panel circle halo ellipse seg'.split(),
    'main': '_ready shutdown _notification store_progress restore _process toggle_screen _input'.split(),
    'controller': ['_init']
}
KEYS = {'LEFT': 37, 'UP': 38, 'RIGHT': 39, 'DOWN': 40, 'ENTER': 13, 'SPACE': 32,
        'ESCAPE': 27, 'SHIFT': 16, 'F11': 122}
PAD = 'A B X Y LEFT_SHOULDER RIGHT_SHOULDER LT RT BACK START LS RS DPAD_UP DPAD_DOWN DPAD_LEFT DPAD_RIGHT'.split()
DIRECTIONS = {'UP': '0,-1', 'DOWN': '0,1', 'LEFT': '-1,0', 'RIGHT': '1,0', 'ZERO': '0,0'}
GLOBALS = dict(zip('int float str abs absf signf sin cos floori ceili roundi maxf maxi max minf mini min randf'.split(),
                   'integer Number String Math.abs Math.abs Math.sign Math.sin Math.cos Math.floor Math.ceil rounded Math.max Math.max Math.max Math.min Math.min Math.min Math.random'.split()))
GLOBALS.update(dict(true='true', false='false', null='null', self='this', PI='Math.PI', TAU='(2*Math.PI)',
                    clampi='clampf', fposmod='posmod', Vector2='vec', Rect2='makeRect', Color='color',
                    Games='gameTypes', Input='Input', Dictionary='Object',
                    InputEventJoypadButton='PadButton', InputEventJoypadMotion='PadAxis'))
for name in 'range posmod clampf lerpf smoothstep move_toward randf_range randi_range'.split():
    GLOBALS[name] = name

# Turn declarations into annotated assignments; keep source line numbers for errors.
def parse(name):
    lines = (ROOT / (name + '.gd')).read_text('utf8').splitlines()
    ignored = False
    matches = []
    for i, raw in enumerate(lines):
        s = raw.rstrip()
        if s.startswith('func '):
            ignored = s[5:s.index('(')] in SKIP.get(name, [])
        if (ignored or s.startswith(('extends ', 'const Games=', 'const Menu=', 'const Controller=', 'const Missions='))
                or name == 'canvas' and '.new()' in s):
            lines[i] = ''
            continue
        s = re.sub(r'^func ', 'def ', s)
        s = re.sub(r'^(\s*)(var|const) (\w+)', r'\1\3: field', s)
        s = re.sub(r'func\((\w+)\):return ', r'lambda \1: ', s)
        depth = len(s) - len(s.lstrip())
        if s.strip() and not s.strip().startswith('#'):
            while matches and depth <= matches[-1]:
                matches.pop()
            if matches and depth == matches[-1]+1:
                s = s[:depth] + 'case ' + s[depth:]
            if s.lstrip().startswith('match '):
                matches.append(depth)
        lines[i] = s
    return ast.parse('\n'.join(lines), filename=name+'.gd')

def emit_class(name, cls, parent='', inherited=()):
    tree = parse(name)
    members = set(inherited)
    for node in tree.body:
        if isinstance(node, ast.AnnAssign):
            members.add(node.target.id)
        else:
            members.add(node.name)
    members.update(SKIP.get(name, []))
    if name == 'canvas':
        members.update('draw_rect draw_arc draw_dashed_line draw_colored_polygon draw_polyline draw_set_transform'.split())
    scope = set()
    def ident(s):
        if s in scope: return s
        if s in members: return 'this.' + s
        if s in GLOBALS: return GLOBALS[s]
        if s.startswith('KEY_'): return str(KEYS[s[4:]] if s[4:] in KEYS else ord(s[4:]))
        if s.startswith('JOY_BUTTON_'): return str(PAD.index(s[11:]))
        if s.startswith('JOY_AXIS_'): return str(['JOY_AXIS_LEFT_X','JOY_AXIS_LEFT_Y'].index(s))
        raise ValueError('Unknown identifier ' + s)

    def op(a, kind, b):
        if isinstance(kind, ast.Add): return f'add({a},{b})'
        if isinstance(kind, ast.Sub): return f'sub({a},{b})'
        if isinstance(kind, ast.Mult): return f'mul({a},{b})'
        if isinstance(kind, ast.Div): return f'div({a},{b})'
        if isinstance(kind, ast.Mod): return f'mod({a},{b})'
        raise ValueError(type(kind))

    def expr(n):
        if isinstance(n, ast.Name): return ident(n.id)
        if isinstance(n, ast.Constant): return json.dumps(n.value, ensure_ascii=False)
        if isinstance(n, ast.List): return '[' + ','.join(expr(x) for x in n.elts) + ']'
        if isinstance(n, ast.Dict):
            return '({' + ','.join(f'[{expr(k)}]:{expr(v)}' for k,v in zip(n.keys,n.values)) + '})'
        if isinstance(n, ast.Attribute):
            if isinstance(n.value, ast.Name) and n.value.id == 'Vector2' and n.attr in DIRECTIONS:
                return 'vec('+DIRECTIONS[n.attr]+')'
            return expr(n.value)+'.'+n.attr
        if isinstance(n, ast.Subscript):
            a,b=expr(n.value),expr(n.slice)
            return f'{a}.at(-1)' if b=='(-1)' else f'{a}[{b}]'
        if isinstance(n, ast.IfExp): return f'(truth({expr(n.test)})?{expr(n.body)}:{expr(n.orelse)})'
        if isinstance(n, ast.BinOp): return op(expr(n.left),n.op,expr(n.right))
        if isinstance(n, ast.UnaryOp):
            if isinstance(n.op, ast.Not): return f'!truth({expr(n.operand)})'
            if isinstance(n.op, ast.USub): return '(-'+expr(n.operand)+')'
        if isinstance(n, ast.BoolOp):
            join = '&&' if isinstance(n.op, ast.And) else '||'
            return '('+join.join('truth('+expr(x)+')' for x in n.values)+')'
        if isinstance(n, ast.Compare) and len(n.ops)==1:
            a,b,k=expr(n.left),expr(n.comparators[0]),n.ops[0]
            if isinstance(k, (ast.In,ast.NotIn)): return ('!' if isinstance(k,ast.NotIn) else '')+f'has({b},{a})'
            if isinstance(k, (ast.Eq,ast.NotEq)): return ('!' if isinstance(k,ast.NotEq) else '')+f'equal({a},{b})'
            if isinstance(k, ast.Is): return f'({a} instanceof {b})'
            sign={ast.Lt:'<',ast.LtE:'<=',ast.Gt:'>',ast.GtE:'>='}[type(k)]
            return f'({a}{sign}{b})'
        if isinstance(n, ast.Lambda):
            var=n.args.args[0].arg
            return var+'=>'+expr(n.body)
        if isinstance(n, ast.Call):
            assert not n.keywords
            args=','.join(expr(v) for v in n.args)
            fn=n.func
            if isinstance(fn, ast.Name):
                if fn.id in ('PackedVector2Array','PackedStringArray','Array'): return args or '[]'
                if fn.id=='get':return f'this[{args}]'
                if fn.id=='set':return f'this[{expr(n.args[0])}]={expr(n.args[1])}'
            if isinstance(fn, ast.Attribute):
                a,m=expr(fn.value),fn.attr
                if m=='new':return f'new ({a})({args})'
                if m=='size' or m=='length':return f'lengthOf({a})'
                if m=='join':return f'{args}.join({a})'
                if m=='front':return f'{a}[0]'
                if m=='get':return f'getItem({a},{args})'
                if m=='is_empty':return f'!lengthOf({a})'
                if m=='is_valid_int':return f'/^-?\\d+$/.test({a})'
                if m=='duplicate':return f'{a}.slice()'
                if m=='trim_prefix':return f'trimPrefix({a},{args})'
                if m=='clear':return f'clearItems({a})'
                if m=='shuffle':return f'shuffle({a})'
                if m=='erase':return f'erase({a},{args})'
                if m=='has':return f'has({a},{args})'
                if m=='remove_at':return f'{a}.splice({args},1)'
                if m=='append_array':return f'{a}.push(...{args})'
                if m=='append' and isinstance(n.args[0],ast.List):
                    # GDScript stores vectors by value in particle and trail records.
                    return f'{a}.push({args}.map(valueCopy))'
                method={'append':'push','push_front':'unshift','pop_back':'pop','begins_with':'startsWith',
                        'ends_with':'endsWith','contains':'includes','replace':'replaceAll','all':'every',
                        'find':'indexOf','substr':'slice'}.get(m,m)
                return f'{a}.{method}({args})'
            return f'{expr(fn)}({args})'
        raise ValueError(ast.dump(n))

    def block(seq):
        return '{\n'+'\n'.join(stmt(x) for x in seq)+'\n}'

    def stmt(n):
        try:
            if isinstance(n, ast.Pass): return ''
            if isinstance(n, ast.Break): return 'break;'
            if isinstance(n, ast.Continue): return 'continue;'
            if isinstance(n, ast.Expr): return expr(n.value)+';'
            if isinstance(n, ast.AnnAssign):
                return 'let '+n.target.id+'=valueCopy('+(expr(n.value) if n.value else 'null')+');'
            if isinstance(n, ast.Assign):return expr(n.targets[0])+'='+expr(n.value)+';'
            if isinstance(n, ast.AugAssign):
                a=expr(n.target)
                return a+'='+op(a,n.op,expr(n.value))+';'
            if isinstance(n, ast.Return):return 'return '+(expr(n.value) if n.value else '')+';'
            if isinstance(n, ast.If):
                return 'if(truth('+expr(n.test)+'))'+block(n.body)+('else'+block(n.orelse) if n.orelse else '')
            if isinstance(n, ast.For):
                return 'for(const '+n.target.id+' of each('+expr(n.iter)+'))'+block(n.body)
            if isinstance(n, ast.Match):
                target=expr(n.subject)
                out=[]
                for case in n.cases:
                    pat=case.pattern
                    cond=''
                    if not isinstance(pat,ast.MatchAs):
                        pats=pat.patterns if isinstance(pat,ast.MatchSequence) else [pat]
                        cond='if('+'||'.join(target+'==='+expr(p.value) for p in pats)+')'
                    out.append(cond+block(case.body))
                return 'else '.join(out)
            raise ValueError(ast.dump(n))
        except ValueError as e:
            raise ValueError(f'{name}.gd:{n.lineno} {e}') from e

    output=['class '+cls+(' extends '+parent if parent else '')+' {']
    if name=='controller':output.append('constructor(host){this.g=host}')
    for node in tree.body:
        scope.clear()
        if isinstance(node,ast.AnnAssign):
            output.append(node.target.id+'='+(expr(node.value) if node.value else 'null')+';')
            continue
        args=[x.arg for x in node.args.args]
        scope.update(args)
        scope.update(x.arg for x in ast.walk(node) if isinstance(x,ast.arg))
        scope.update(x.target.id for x in ast.walk(node) if isinstance(x,(ast.AnnAssign,ast.For)))
        for i,default in enumerate(node.args.defaults, -len(node.args.defaults)):
            args[i]+='='+expr(default)
        # These HTML screens use live 3D previews and a pet-only gallery.
        if name=='menus' and node.name in ('map','map_tip','map_lesson','garage','open_garage'):continue
        method='constructor' if node.name=='_init' else node.name
        output.append(method+'('+','.join(args)+')'+block(node.body))
    print('\n'.join(output)+'\n}')
    return members

if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf8', newline='\n')
    canvas=emit_class('canvas','Draw','BrowserCanvas')
    for game in GAMES:emit_class(game,game.title())
    print('const gameTypes=['+','.join(g.title() for g in GAMES)+'];')
    emit_class('missions','Missions')
    emit_class('menus','Menus')
    emit_class('controller','Controller')
    emit_class('main','Rules','Draw',canvas)
