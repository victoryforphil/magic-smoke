#include <BRepAlgoAPI_Cut.hxx>
#include <BRepBndLib.hxx>
#include <BRepCheck_Analyzer.hxx>
#include <BRepPrimAPI_MakeBox.hxx>
#include <BRepPrimAPI_MakeCylinder.hxx>
#include <BRep_Builder.hxx>
#include <Bnd_Box.hxx>
#include <STEPControl_Reader.hxx>
#include <STEPControl_Writer.hxx>
#include <TopExp_Explorer.hxx>
#include <TopoDS_Compound.hxx>
#include <gp_Ax2.hxx>

#include <cmath>
#include <iostream>
#include <stdexcept>
#include <string_view>

namespace {

// Millimeters, using the top-view package orientation in ST DocID022265 Rev 7.
constexpr double BODY_WIDTH = 5.0;
constexpr double BODY_HEIGHT = 0.55;
constexpr double BODY_STANDOFF = 0.02;
constexpr double LEAD_WIDTH = 0.23;
constexpr double LEAD_LENGTH = 0.40;
constexpr double EXPOSED_PAD_WIDTH = 3.50;
constexpr double LEAD_PITCH = 0.50;
constexpr int LEADS_PER_SIDE = 8;
constexpr int PACKAGE_SOLIDS = 34;

TopoDS_Shape makePackage() {
    const double edge = BODY_WIDTH / 2;
    const auto body = BRepPrimAPI_MakeBox(
        gp_Pnt(-edge, -edge, BODY_STANDOFF),
        BODY_WIDTH, BODY_WIDTH, BODY_HEIGHT - BODY_STANDOFF).Shape();
    // A simplified visible recess at the pin-one corner, looking from +Z.
    const auto recess = BRepPrimAPI_MakeCylinder(
        gp_Ax2(gp_Pnt(-1.9, 1.9, 0.48), gp_Dir(0, 0, 1)), 0.19, 0.10).Shape();

    TopoDS_Compound package;
    BRep_Builder builder;
    builder.MakeCompound(package);
    builder.Add(package, BRepAlgoAPI_Cut(body, recess).Shape());
    const double halfPad = EXPOSED_PAD_WIDTH / 2;
    const auto exposedPad = BRepPrimAPI_MakeBox(
        gp_Pnt(-halfPad, -halfPad, 0), EXPOSED_PAD_WIDTH,
        EXPOSED_PAD_WIDTH, BODY_STANDOFF).Shape();
    builder.Add(package, exposedPad);

    for (int pin = 0; pin < LEADS_PER_SIDE; ++pin) {
        const double side = (pin - (LEADS_PER_SIDE - 1) / 2.0) * LEAD_PITCH;
        const double leadEdge = side - LEAD_WIDTH / 2;
        const auto left = BRepPrimAPI_MakeBox(gp_Pnt(-edge, leadEdge, 0),
            LEAD_LENGTH, LEAD_WIDTH, BODY_STANDOFF).Shape();
        const auto right = BRepPrimAPI_MakeBox(gp_Pnt(edge - LEAD_LENGTH, leadEdge, 0),
            LEAD_LENGTH, LEAD_WIDTH, BODY_STANDOFF).Shape();
        const auto bottom = BRepPrimAPI_MakeBox(gp_Pnt(leadEdge, -edge, 0),
            LEAD_WIDTH, LEAD_LENGTH, BODY_STANDOFF).Shape();
        const auto top = BRepPrimAPI_MakeBox(gp_Pnt(leadEdge, edge - LEAD_LENGTH, 0),
            LEAD_WIDTH, LEAD_LENGTH, BODY_STANDOFF).Shape();
        builder.Add(package, left);
        builder.Add(package, right);
        builder.Add(package, bottom);
        builder.Add(package, top);
    }
    return package;
}

void checkModel(const char* path) {
    STEPControl_Reader reader;
    if (reader.ReadFile(path) != IFSelect_RetDone || reader.TransferRoots() == 0) {
        throw std::runtime_error("Cannot import the STEP model");
    }

    const auto shape = reader.OneShape();
    int solids = 0;
    for (TopExp_Explorer solid(shape, TopAbs_SOLID); solid.More(); solid.Next()) {
        if (!BRepCheck_Analyzer(solid.Current()).IsValid()) {
            throw std::runtime_error("STEP import contains an invalid solid");
        }
        ++solids;
    }

    Bnd_Box bounds;
    BRepBndLib::Add(shape, bounds);
    double xmin, ymin, zmin, xmax, ymax, zmax;
    bounds.Get(xmin, ymin, zmin, xmax, ymax, zmax);
    const auto near = [](double actual, double expected) {
        return std::abs(actual - expected) < 0.001;
    };
    const double edge = BODY_WIDTH / 2;
    if (solids != PACKAGE_SOLIDS || !near(xmin, -edge) || !near(ymin, -edge) ||
        !near(xmax, edge) || !near(ymax, edge) || !near(zmin, 0) ||
        !near(zmax, BODY_HEIGHT)) {
        throw std::runtime_error("Unexpected STEP solids, origin, or package dimensions");
    }
    std::cout << solids << " valid solids, centered 5 × 5 × 0.55 mm, seated at Z = 0\n";
}

}  // namespace

int main(int argc, char** argv) {
    if (argc != 3 || (std::string_view(argv[1]) != "write" &&
                      std::string_view(argv[1]) != "check")) {
        std::cerr << "Usage: ufqfpn32-step write|check model.step\n";
        return 2;
    }
    try {
        if (std::string_view(argv[1]) == "write") {
            STEPControl_Writer writer;
            if (writer.Transfer(makePackage(), STEPControl_AsIs) != IFSelect_RetDone ||
                writer.Write(argv[2]) != IFSelect_RetDone) {
                throw std::runtime_error("Cannot write the STEP model");
            }
        }
        checkModel(argv[2]);
    } catch (const std::exception& error) {
        std::cerr << error.what() << '\n';
        return 1;
    }
}
