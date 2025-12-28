class TeacherFetcher {
  constructor(bookingEngine) {
    this.bookingEngine = bookingEngine;
  }

  async fetchAllTeachers(weekOffset = '+1') {
    const teachers = await this.bookingEngine.fetchTeacherList(weekOffset);
    
    return teachers.map(t => ({
      id: t.id,
      name: t.Name,
      classCount: parseInt(t.Count) || 0,
      sort: parseInt(t.Sort) || 0,
      isPromoted: t.is_Promote === 'Y',
      isFavorite: t.Checked === t.id
    }));
  }

  async searchTeachers(query, weekOffset = '+1') {
    const all = await this.fetchAllTeachers(weekOffset);
    const lowerQuery = query.toLowerCase();
    
    return all.filter(t => 
      t.name.toLowerCase().includes(lowerQuery) ||
      t.id.includes(query)
    );
  }
}

module.exports = TeacherFetcher;


