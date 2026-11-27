export default function MissionVision() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-5xl mx-auto px-4 grid md:grid-cols-2 gap-8">
        <div className="p-6 rounded-xl border bg-gray-50">
          <h2 className="text-2xl font-bold mb-2">Our Mission</h2>
          <p className="text-gray-600">Making Digital Commerce Accessible to Everyone. Empower businesses to grow online while providing customers with a convenient, reliable, and secure shopping experience.</p>
        </div>
        <div className="p-6 rounded-xl border bg-gray-50">
          <h2 className="text-2xl font-bold mb-2">Our Vision</h2>
          <p className="text-gray-600">Building a Trusted Digital Commerce Ecosystem. A connected marketplace where businesses of all sizes can grow, reach new customers, and compete in the digital economy.</p>
        </div>
      </div>
    </section>
  );
}