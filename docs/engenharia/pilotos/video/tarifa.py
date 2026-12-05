from manim import Axes, Create, Dot, FadeIn, FadeOut, Line, Scene, Text, VGroup, DOWN, UP, LEFT, RIGHT, config

config.background_color = "#FBFAF5"

INK = "#223C2D"
GREEN = "#276449"
RUST = "#9A3D26"


class GabaruTarifa(Scene):
    def construct(self):
        title = Text("Tarifa de água por faixa", color=INK, font_size=42).to_edge(UP)
        axes = Axes(
            x_range=[0, 8, 1],
            y_range=[0, 80, 20],
            x_length=8.7,
            y_length=4.0,
            tips=False,
            axis_config={"color": INK, "include_numbers": False},
        ).shift(0.18 * UP)
        axes_labels = VGroup(
            Text("Consumo (m³)", color=INK, font_size=22).next_to(axes.x_axis, DOWN).shift(3.0 * RIGHT + 0.43 * DOWN),
            Text("Valor (R$)", color=INK, font_size=22).next_to(axes.y_axis, LEFT).shift(2.15 * UP),
        )
        origin = Text("0", color=INK, font_size=22).next_to(axes.c2p(0, 0), DOWN)
        five = Text("5", color=INK, font_size=22).next_to(axes.c2p(5, 0), DOWN)
        seven = Text("7", color=INK, font_size=22).next_to(axes.c2p(7, 0), DOWN)
        forty = Text("40", color=INK, font_size=22).next_to(axes.c2p(0, 40), LEFT)
        sixty_four = Text("64", color=INK, font_size=22).next_to(axes.c2p(0, 64), LEFT)
        fixed = Line(axes.c2p(0, 40), axes.c2p(5, 40), color=GREEN, stroke_width=9)
        extra = Line(axes.c2p(5, 40), axes.c2p(8, 76), color=RUST, stroke_width=9)
        limit = Dot(axes.c2p(5, 40), color=INK)
        example = Dot(axes.c2p(7, 64), color=INK)
        guides = VGroup(
            Line(axes.c2p(5, 0), axes.c2p(5, 40), color=INK, stroke_width=2),
            Line(axes.c2p(7, 0), axes.c2p(7, 64), color=INK, stroke_width=2),
            Line(axes.c2p(0, 64), axes.c2p(7, 64), color=INK, stroke_width=2),
        )
        caption = self.caption("Até 5 m³, o valor é R$ 40.")
        self.play(FadeIn(title), Create(axes), FadeIn(axes_labels), FadeIn(origin))
        self.play(Create(fixed), FadeIn(forty), FadeIn(five), FadeIn(limit), Create(guides[0]), FadeIn(caption))
        self.wait(3)

        caption = self.change_caption(caption, "Acima de 5 m³, cada m³ excedente custa R$ 12.")
        self.play(Create(extra))
        self.wait(3)

        caption = self.change_caption(caption, "Com 7 m³, a conta é R$ 40 + 2 × R$ 12 = R$ 64.")
        self.play(Create(guides[1]), Create(guides[2]), FadeIn(example), FadeIn(seven), FadeIn(sixty_four))
        self.wait(3)

        self.change_caption(caption, "Para x > 5, V = 40 + 12(x − 5) = 12x − 20. Alternativa A.")
        self.wait(4)

    def caption(self, text):
        return Text(text, color=INK, font_size=29).to_edge(DOWN, buff=0.36)

    def change_caption(self, old, text):
        new = self.caption(text)
        self.play(FadeOut(old), FadeIn(new), run_time=0.5)
        return new
