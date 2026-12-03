using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

internal static class Setup {
    [STAThread]
    private static void Main() {
        Application.EnableVisualStyles();
        var prompt = "ThunderPT instalará el puente local de ChatGPT y guardará el complemento para Thunderbird.\n\n" +
            "Después tendrás que cargar el XPI temporalmente desde about:debugging.\n\n¿Continuar?";
        if (MessageBox.Show(prompt, "ThunderPT 0.3.0", MessageBoxButtons.YesNo, MessageBoxIcon.Information) != DialogResult.Yes) return;
        try {
            string root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "ThunderPT");
            string bridge = Path.Combine(root, "bridge");
            string exe = Path.Combine(bridge, "dist", "win-x64");
            Directory.CreateDirectory(exe);
            Extract("bridge.exe", Path.Combine(exe, "ThunderPT.ChatGPT.exe"));
            Extract("install.ps1", Path.Combine(bridge, "install-windows.ps1"));
            Extract("uninstall.ps1", Path.Combine(bridge, "uninstall-windows.ps1"));
            Extract("addon.xpi", Path.Combine(root, "ThunderPT-0.3.0.xpi"));
            Extract("readme.txt", Path.Combine(root, "LEEME.txt"));
            var info = new ProcessStartInfo("powershell.exe");
            info.Arguments = "-NoProfile -ExecutionPolicy Bypass -File \"" + Path.Combine(bridge, "install-windows.ps1") + "\"";
            info.CreateNoWindow = true;
            info.UseShellExecute = false;
            info.WindowStyle = ProcessWindowStyle.Hidden;
            using (Process proc = Process.Start(info)) { proc.WaitForExit(); if (proc.ExitCode != 0) throw new Exception("No se pudo registrar el puente local (código " + proc.ExitCode + ")."); }
            MessageBox.Show("Puente instalado y XPI guardado en:\n" + root + "\n\nEn Thunderbird, abrí about:debugging#/runtime/this-thunderbird → Cargar complemento temporal y seleccioná ThunderPT-0.3.0.xpi.\n\nEl XPI de prueba se quitará al cerrar Thunderbird; para instalarlo permanentemente requiere firma de Mozilla.", "ThunderPT está listo", MessageBoxButtons.OK, MessageBoxIcon.Information);
            Process.Start("explorer.exe", root);
        } catch (Exception ex) {
            MessageBox.Show("No se pudo completar la instalación.\n\n" + ex.Message, "ThunderPT", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }
    private static void Extract(string resource, string target) {
        using (Stream input = Assembly.GetExecutingAssembly().GetManifestResourceStream(resource)) {
            if (input == null) throw new Exception("Falta un archivo del instalador: " + resource);
            using (FileStream output = File.Create(target)) input.CopyTo(output);
        }
    }
}
