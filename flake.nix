{
  description = "Development tools for the Jupiter-8 Herdr layout";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.11";

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "aarch64-darwin"
        "aarch64-linux"
        "x86_64-linux"
      ];
    in
    {
      devShells = nixpkgs.lib.genAttrs systems (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
        in
        rec {
          ci = pkgs.mkShellNoCC {
            packages = with pkgs; [
              actionlint
              commitlint
              editorconfig-checker
              git
              jq
              just
              libxml2.bin
              markdownlint-cli2
              nixfmt
              nodejs
              oxlint
              shellcheck
              statix
              yamllint
            ];
          };
          default = pkgs.mkShellNoCC {
            inputsFrom = [ ci ];
            packages = with pkgs; [
              just-lsp
              marksman
              nil
              typescript-language-server
              vscode-langservers-extracted
              yaml-language-server
            ];
          };
        }
      );
    };
}
