package arcade;

import com.intellij.ide.highlighter.HtmlFileType;
import com.intellij.openapi.application.ApplicationInfo;
import com.intellij.openapi.application.ApplicationManager;
import com.intellij.openapi.application.ApplicationStarter;
import com.intellij.openapi.command.WriteCommandAction;
import com.intellij.openapi.project.ProjectManager;
import com.intellij.psi.PsiFileFactory;
import com.intellij.psi.util.PsiTreeUtil;
import com.intellij.psi.xml.XmlTag;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.atomic.AtomicReference;

/** Build the booth panel inside IntelliJ, using the HTML syntax tree rather than string offsets. */
public final class BoothBuilder implements ApplicationStarter {
    @Override public String getCommandName() { return "orbitBooth"; }
    @Override public boolean isHeadless() { return true; }
    @Override public int getRequiredModality() { return NOT_IN_EDT; }
    @Override public void main(List<String> args) {
        try {
            Path root = Path.of(args.get(1));
            String template = Files.readString(root.resolve("ide/station.html"));
            var result = new AtomicReference<String>();
            var app = ApplicationManager.getApplication();
            System.out.println("Orbit Rush / IntelliJ " + ApplicationInfo.getInstance().getBuild());
            app.invokeAndWait(() -> {
                var project = ProjectManager.getInstance().getDefaultProject();
                WriteCommandAction.runWriteCommandAction(project, () -> {
                    var factory = PsiFileFactory.getInstance(project);
                    var html = factory.createFileFromText("station.html", HtmlFileType.INSTANCE, template);
                    var ids = new HashMap<String, XmlTag>();
                    for (XmlTag tag : PsiTreeUtil.findChildrenOfType(html, XmlTag.class)) {
                        String id = tag.getAttributeValue("id");
                        if (id != null && ids.put(id, tag) != null) throw new IllegalStateException("Duplicate " + id);
                    }
                    var board = Objects.requireNonNull(ids.get("board"));
                    var slot = Objects.requireNonNull(ids.get("booth-slot"));
                    if (slot.getParentTag() != board) throw new IllegalStateException("Booth panel must be on the board");
                    String[] titles = {"Opening", "Pressure", "Clutch"};
                    var layout = new StringBuilder("<section id=\"recap\" aria-label=\"Daily hit rates\"><small id=\"runs\">No runs yet</small><div class=\"stages\">");
                    for (int i=0; i<titles.length; i++) {
                        layout.append("<div><span>").append(titles[i]).append("</span><b id=\"rate")
                              .append(i).append("\">—</b><progress max=\"100\" value=\"0\" aria-label=\"")
                              .append(titles[i]).append(" hit rate\"></progress></div>");
                    }
                    layout.append("</div><button id=\"exportRuns\" disabled>Download recap · CSV</button></section>");
                    var panel = factory.createFileFromText("panel.html", HtmlFileType.INSTANCE, layout.toString());
                    var element = Objects.requireNonNull(PsiTreeUtil.findChildOfType(panel, XmlTag.class));
                    slot.replace(element);
                    var tags = PsiTreeUtil.findChildrenOfType(board, XmlTag.class);
                    if (tags.stream().filter(t -> t.getName().equals("progress")).count()!=3)
                        throw new IllegalStateException("Incomplete report");
                    result.set(html.getText());
                });
            });
            if (result.get()==null) throw new IllegalStateException("No output");
            Files.writeString(root.resolve("index.html"),result.get());
            System.out.println("Built index.html / 3 stage meters and CSV control");
            System.exit(0);
        } catch (Throwable error) {
            error.printStackTrace();
            System.exit(1);
        }
    }
}
